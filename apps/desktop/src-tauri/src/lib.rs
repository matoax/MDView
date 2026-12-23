mod menu;

use parking_lot::Mutex;
use serde::Serialize;
use std::path::Path;
use std::sync::Arc;
use tauri::{AppHandle, Emitter, Manager, State};

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AppInfo {
  name: String,
  version: String,
  locale: String,
}

pub struct AppState {
  pub locale: Mutex<String>,
  pub theme: Mutex<String>,
  pub launch_paths: Mutex<Vec<String>>,
}

fn collect_launch_paths() -> Vec<String> {
  std::env::args()
    .skip(1)
    .filter(|a| !a.starts_with('-'))
    .filter(|a| {
      let p = Path::new(a);
      p.is_file()
    })
    .collect()
}

fn rebuild(app: &AppHandle, state: &AppState) -> Result<(), String> {
  let locale = state.locale.lock().clone();
  let theme = state.theme.lock().clone();
  menu::rebuild_menu(app, &locale, &theme).map_err(|e| e.to_string())
}

#[tauri::command]
fn greet(name: &str) -> String {
  format!("Hello, {name}! MDView is ready.")
}

#[tauri::command]
fn get_app_info(state: State<'_, Arc<AppState>>) -> AppInfo {
  AppInfo {
    name: "MDView".into(),
    version: env!("CARGO_PKG_VERSION").into(),
    locale: state.locale.lock().clone(),
  }
}

#[tauri::command]
fn take_launch_paths(state: State<'_, Arc<AppState>>) -> Vec<String> {
  std::mem::take(&mut *state.launch_paths.lock())
}

#[tauri::command]
fn reveal_in_folder(path: String) -> Result<(), String> {
  let p = Path::new(&path);
  if !p.exists() {
    return Err("路径不存在".into());
  }
  #[cfg(windows)]
  {
    std::process::Command::new("explorer")
      .arg(format!("/select,{path}"))
      .spawn()
      .map_err(|e| e.to_string())?;
    return Ok(());
  }
  #[cfg(not(windows))]
  {
    let _ = path;
    Err("仅 Windows 支持在文件夹中显示".into())
  }
}

#[tauri::command]
fn open_default_apps_settings() -> Result<(), String> {
  #[cfg(windows)]
  {
    std::process::Command::new("cmd")
      .args(["/C", "start", "", "ms-settings:defaultapps"])
      .spawn()
      .map_err(|e| e.to_string())?;
    return Ok(());
  }
  #[cfg(not(windows))]
  {
    Err("仅 Windows 支持打开系统默认应用设置".into())
  }
}

#[tauri::command]
fn open_author_site() -> Result<(), String> {
  #[cfg(windows)]
  {
    std::process::Command::new("cmd")
      .args(["/C", "start", "", "https://www.mataox.com"])
      .spawn()
      .map_err(|e| e.to_string())?;
    return Ok(());
  }
  #[cfg(not(windows))]
  {
    Err("无法打开网址".into())
  }
}

pub fn apply_locale(app: &AppHandle, state: &AppState, locale: &str) -> Result<(), String> {
  let normalized = match locale {
    "en-US" => "en-US",
    _ => "zh-CN",
  };
  *state.locale.lock() = normalized.to_string();
  rebuild(app, state)?;
  let _ = app.emit("locale://changed", normalized);
  Ok(())
}

#[tauri::command]
fn set_locale(
  app: AppHandle,
  state: State<'_, Arc<AppState>>,
  locale: String,
) -> Result<(), String> {
  apply_locale(&app, &state, &locale)
}

#[tauri::command]
fn set_menu_theme(
  app: AppHandle,
  state: State<'_, Arc<AppState>>,
  theme: String,
) -> Result<(), String> {
  let id = match theme.as_str() {
    "newsprint" | "night" | "pixyll" | "whitey" | "github" => theme,
    _ => "github".into(),
  };
  *state.theme.lock() = id;
  rebuild(&app, &state)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  let launch_paths = collect_launch_paths();
  let state = Arc::new(AppState {
    locale: Mutex::new("zh-CN".into()),
    theme: Mutex::new("github".into()),
    launch_paths: Mutex::new(launch_paths),
  });

  tauri::Builder::default()
    .plugin(tauri_plugin_opener::init())
    .plugin(tauri_plugin_dialog::init())
    .plugin(tauri_plugin_fs::init())
    .manage(state.clone())
    .invoke_handler(tauri::generate_handler![
      greet,
      get_app_info,
      set_locale,
      set_menu_theme,
      take_launch_paths,
      reveal_in_folder,
      open_default_apps_settings,
      open_author_site,
    ])
    .on_menu_event(|app, event| menu::on_menu_event(app, event))
    .setup(move |app| {
      rebuild(app.handle(), &state)?;
      if let Some(window) = app.get_webview_window("main") {
        let _ = window;
      }
      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("error while running MDView");
}
