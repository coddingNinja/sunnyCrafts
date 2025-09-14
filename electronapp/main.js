const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../ExpressApp/.env') }); 

require('../ExpressApp/app.js');
const {validateUser} =require("../ExpressApp/models/users.js")
const { app, BrowserWindow, screen,ipcMain } = require('electron');
const { title } = require('process');
let mainWindow;
let loginwindow

function createLoginWindow() {
   let { height, width } = screen.getPrimaryDisplay().workAreaSize;
    loginwindow = new BrowserWindow({
        width: width,
        height: height,
        title:"Login Page",
        webPreferences: {
            devTools:false,
            nodeIntegration: true,
            contextIsolation: false
        },
        resizable: true,
        modal: true
    });

    loginwindow.loadFile(path.join(__dirname,'../ExpressApp/views/login.html'));
}

function createWindow() {
  const { height, width } = screen.getPrimaryDisplay().workAreaSize;
  mainWindow = new BrowserWindow({
    height,
    width,
    webPreferences: {
      nodeIntegration: false,
    },
  });

  mainWindow.loadURL('http://localhost:3000');


  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.key === 'Escape') {
      if (mainWindow.webContents.canGoBack()) {
        mainWindow.webContents.goBack()
      }
    }
  });
}

app.whenReady().then(createLoginWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

ipcMain.on("form-added",()=>{
  alert('Form Submitted!');
})

ipcMain.on('login-attempt', async (event, { username, password }) => {
    try {
        const user = await validateUser(username, password);
        if(user){
            event.sender.send('login-response', true);
            loginwindow.close();  
            createWindow();   
        } else {
            console.log(user)
            event.sender.send('login-response', false, 'Invalid username or password');
        }
    } catch(err) {
        event.sender.send('login-response', false, 'Error verifying user');
        console.error(err);
    }
});

ipcMain.on("on-logout",()=>{
  app.quit();
})