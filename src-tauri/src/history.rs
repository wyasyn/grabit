use std::collections::HashSet;
use std::path::PathBuf;

use tauri::{AppHandle, Manager};

use crate::models::{now_millis, HistoryItem, Status};
use crate::state::AppState;

fn history_file(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("cannot resolve app data dir: {e}"))?;
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir.join("history.json"))
}

pub fn load(app: &AppHandle) -> Vec<HistoryItem> {
    history_file(app)
        .ok()
        .and_then(|p| std::fs::read_to_string(p).ok())
        .and_then(|s| serde_json::from_str(&s).ok())
        .map(unique_ids)
        .unwrap_or_default()
}

/// Give every item its own id. Up to 0.2.0 a retry left its failed row behind under the same
/// id, and links added in the same millisecond shared one. Keep the newest row of a retry
/// (history is newest first) and renumber the rest.
fn unique_ids(items: Vec<HistoryItem>) -> Vec<HistoryItem> {
    let mut used: HashSet<u64> = items.iter().map(|i| i.id).collect();
    let mut kept: Vec<HistoryItem> = Vec::with_capacity(items.len());
    for mut item in items {
        let same_id = kept.iter().find(|k| k.id == item.id);
        if let Some(newer) = same_id {
            let retried = item.status == Status::Error
                && newer.url == item.url
                && newer.quality == item.quality;
            if retried {
                continue;
            }
            while !used.insert(item.id) {
                item.id += 1;
            }
        }
        kept.push(item);
    }
    kept
}

/// Put an item at the top, in place of an earlier attempt at the same download.
fn put(history: &mut Vec<HistoryItem>, item: HistoryItem) {
    history.retain(|h| h.id != item.id);
    history.insert(0, item);
    history.truncate(500);
}

fn persist(app: &AppHandle, items: &[HistoryItem]) {
    if let Ok(path) = history_file(app) {
        if let Ok(json) = serde_json::to_string_pretty(items) {
            let _ = std::fs::write(path, json);
        }
    }
}

/// Snapshot a finished (done or failed) download into persistent history.
pub fn record(app: &AppHandle, download_id: u64) {
    let state = app.state::<AppState>();
    let entry = {
        let downloads = state.downloads.lock().unwrap();
        match downloads.get(&download_id) {
            Some(e) => e.clone(),
            None => return,
        }
    };
    let item = HistoryItem {
        id: entry.created_at, // unique, kept by a retry, and stable across sessions
        url: entry.url,
        title: entry.title,
        thumbnail: entry.thumbnail,
        quality: entry.quality,
        file_path: entry.file_path,
        total_bytes: entry.total_bytes,
        status: entry.status,
        finished_at: now_millis(),
    };
    let mut history = state.history.lock().unwrap();
    put(&mut history, item);
    persist(app, &history);
}

#[tauri::command]
pub fn get_history(state: tauri::State<'_, AppState>) -> Vec<HistoryItem> {
    state.history.lock().unwrap().clone()
}

#[tauri::command]
pub fn remove_history_item(app: AppHandle, state: tauri::State<'_, AppState>, id: u64) {
    let mut history = state.history.lock().unwrap();
    history.retain(|h| h.id != id);
    persist(&app, &history);
}

#[tauri::command]
pub fn clear_history(app: AppHandle, state: tauri::State<'_, AppState>) {
    let mut history = state.history.lock().unwrap();
    history.clear();
    persist(&app, &history);
}

#[cfg(test)]
mod tests {
    use super::{put, unique_ids};
    use crate::models::{HistoryItem, Status};

    fn item(id: u64, url: &str, status: Status) -> HistoryItem {
        HistoryItem {
            id,
            url: url.into(),
            title: url.into(),
            thumbnail: None,
            quality: "best".into(),
            file_path: None,
            total_bytes: None,
            status,
            finished_at: 0,
        }
    }

    #[test]
    fn a_retry_replaces_its_failed_row() {
        let mut history = vec![item(2, "b", Status::Done), item(1, "a", Status::Error)];
        put(&mut history, item(1, "a", Status::Done));
        let rows: Vec<_> = history.iter().map(|h| (h.id, h.status)).collect();
        assert_eq!(rows, [(1, Status::Done), (2, Status::Done)]);
    }

    #[test]
    fn loading_repairs_shared_ids() {
        let history = unique_ids(vec![
            item(1, "a", Status::Done),
            item(1, "a", Status::Error),
            item(1, "b", Status::Done),
            item(2, "c", Status::Error),
        ]);
        let rows: Vec<_> = history.iter().map(|h| (h.id, h.url.as_str())).collect();
        assert_eq!(rows, [(1, "a"), (3, "b"), (2, "c")]);
        assert_eq!(history[0].status, Status::Done);
    }
}
