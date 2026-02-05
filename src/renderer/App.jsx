import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  return (
    <div className="app">
      <FileManager />
    </div>
  );
}

// File Manager Component
function FileManager() {
  const [currentPath, setCurrentPath] = useState('');
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [renamingFile, setRenamingFile] = useState(null);
  const [newFileName, setNewFileName] = useState('');

  // Load files when path changes
  useEffect(() => {
    if (currentPath) {
      loadFiles(currentPath);
    }
  }, [currentPath]);

  // Initialize with current directory or prompt to select folder
  useEffect(() => {
    // Try to load last opened folder from localStorage
    const lastFolder = localStorage.getItem('lastOpenedFolder');
    if (lastFolder) {
      setCurrentPath(lastFolder);
    }
  }, []);

  const loadFiles = async (path) => {
    setLoading(true);
    setError('');

    try {
      const fileList = await window.electronAPI.readDirectory(path);
      setFiles(fileList.sort((a, b) => {
        // Sort directories first, then files alphabetically
        if (a.isDirectory && !b.isDirectory) return -1;
        if (!a.isDirectory && b.isDirectory) return 1;
        return a.name.localeCompare(b.name);
      }));
    } catch (err) {
      setError(`Ошибка загрузки файлов: ${err.message}`);
      setFiles([]);
    } finally {
      setLoading(false);
    }
  };

  const selectFolder = async () => {
    try {
      const folderPath = await window.electronAPI.selectFolder();
      if (folderPath) {
        setCurrentPath(folderPath);
        localStorage.setItem('lastOpenedFolder', folderPath);
      }
    } catch (err) {
      setError(`Ошибка выбора папки: ${err.message}`);
    }
  };

  const openFile = async (file) => {
    try {
      if (file.isDirectory) {
        setCurrentPath(file.path);
        localStorage.setItem('lastOpenedFolder', file.path);
      } else {
        await window.electronAPI.openFile(file.path);
      }
    } catch (err) {
      setError(`Ошибка открытия файла: ${err.message}`);
    }
  };

  const deleteFile = async (file) => {
    if (!confirm(`Удалить ${file.isDirectory ? 'папку' : 'файл'} "${file.name}"?`)) {
      return;
    }

    try {
      await window.electronAPI.deleteFile(file.path);
      // Reload current directory
      loadFiles(currentPath);
    } catch (err) {
      setError(`Ошибка удаления: ${err.message}`);
    }
  };

  const startRename = (file) => {
    setRenamingFile(file);
    setNewFileName(file.name);
  };

  const cancelRename = () => {
    setRenamingFile(null);
    setNewFileName('');
  };

  const confirmRename = async () => {
    if (!newFileName.trim() || newFileName === renamingFile.name) {
      cancelRename();
      return;
    }

    try {
      const newPath = renamingFile.path.replace(renamingFile.name, newFileName.trim());
      await window.electronAPI.renameFile(renamingFile.path, newPath);
      // Reload current directory
      loadFiles(currentPath);
      cancelRename();
    } catch (err) {
      setError(`Ошибка переименования: ${err.message}`);
    }
  };

  const goUp = () => {
    if (currentPath) {
      const parentPath = currentPath.substring(0, currentPath.lastIndexOf('\\')) ||
                        currentPath.substring(0, currentPath.lastIndexOf('/'));
      if (parentPath && parentPath !== currentPath) {
        setCurrentPath(parentPath);
        localStorage.setItem('lastOpenedFolder', parentPath);
      }
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const getFileIcon = (file) => {
    if (file.isDirectory) {
      return '📁';
    }

    const ext = file.type.toLowerCase();
    switch (ext) {
      case '.jpg':
      case '.jpeg':
      case '.png':
      case '.gif':
      case '.bmp':
        return '🖼️';
      case '.pdf':
        return '📄';
      case '.txt':
        return '📝';
      case '.mp3':
      case '.wav':
      case '.flac':
        return '🎵';
      case '.mp4':
      case '.avi':
      case '.mkv':
        return '🎬';
      case '.zip':
      case '.rar':
      case '.7z':
        return '📦';
      case '.js':
      case '.jsx':
      case '.ts':
      case '.tsx':
        return '⚛️';
      case '.html':
        return '🌐';
      case '.css':
        return '🎨';
      default:
        return '📄';
    }
  };

  return (
    <div className="file-manager">
      <h1>📁 File Manager</h1>

      {/* Controls */}
      <div className="controls">
        <button className="select-folder-btn" onClick={selectFolder}>
          📂 Выбрать папку
        </button>
        {currentPath && (
          <button className="go-up-btn" onClick={goUp}>
            ⬆️ Вверх
          </button>
        )}
      </div>

      {/* Current Path */}
      {currentPath && (
        <div className="current-path">
          <strong>Текущая папка:</strong> {currentPath}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="error-message">
          ❌ {error}
          <button onClick={() => setError('')}>✕</button>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="loading">
          ⏳ Загрузка...
        </div>
      )}

      {/* File List */}
      {!loading && currentPath && (
        <div className="file-list">
          {files.length === 0 ? (
            <div className="empty-folder">
              📭 Папка пуста
            </div>
          ) : (
            <div className="files-grid">
              {files.map((file) => (
                <div
                  key={file.path}
                  className={`file-item ${selectedFile?.path === file.path ? 'selected' : ''}`}
                  onClick={() => setSelectedFile(file)}
                  onDoubleClick={() => openFile(file)}
                >
                  <div className="file-icon">
                    {getFileIcon(file)}
                  </div>

                  <div className="file-info">
                    {renamingFile?.path === file.path ? (
                      <input
                        type="text"
                        value={newFileName}
                        onChange={(e) => setNewFileName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') confirmRename();
                          if (e.key === 'Escape') cancelRename();
                        }}
                        onBlur={confirmRename}
                        autoFocus
                        className="rename-input"
                      />
                    ) : (
                      <div className="file-name" title={file.name}>
                        {file.name}
                      </div>
                    )}

                    <div className="file-details">
                      {file.isDirectory ? (
                        <span className="file-type">Папка</span>
                      ) : (
                        <>
                          <span className="file-size">{formatFileSize(file.size)}</span>
                          <span className="file-type">{file.type}</span>
                        </>
                      )}
                    </div>

                    <div className="file-date">
                      {new Date(file.modified).toLocaleString('ru-RU')}
                    </div>
                  </div>

                  {selectedFile?.path === file.path && (
                    <div className="file-actions">
                      <button
                        className="action-btn open-btn"
                        onClick={(e) => { e.stopPropagation(); openFile(file); }}
                        title="Открыть"
                      >
                        📂
                      </button>
                      <button
                        className="action-btn rename-btn"
                        onClick={(e) => { e.stopPropagation(); startRename(file); }}
                        title="Переименовать"
                      >
                        ✏️
                      </button>
                      <button
                        className="action-btn delete-btn"
                        onClick={(e) => { e.stopPropagation(); deleteFile(file); }}
                        title="Удалить"
                      >
                        🗑️
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Instructions */}
      {!currentPath && !loading && (
        <div className="instructions">
          <h3>🚀 Как использовать:</h3>
          <ol>
            <li>Нажмите "Выбрать папку" для выбора директории</li>
            <li>Кликните на файл/папку для выделения</li>
            <li>Двойной клик для открытия файла или входа в папку</li>
            <li>Используйте кнопки действий для управления файлами</li>
          </ol>
        </div>
      )}
    </div>
  );
}

export default App;