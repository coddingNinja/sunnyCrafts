const { ipcRenderer } = require('electron');
document.addEventListener("DOMContentLoaded", () => {
  const logoutBtn = document.getElementById("logout");
logoutBtn.addEventListener("click",()=>{
  ipcRenderer.send("on-logout")
})
});