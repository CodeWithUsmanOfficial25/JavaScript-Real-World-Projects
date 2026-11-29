export function toast(message) {
 const root=document.getElementById("toastRoot");
 const item=document.createElement("div");item.className="toast";item.textContent=message;root.append(item);
 setTimeout(()=>item.remove(),2800);
}
