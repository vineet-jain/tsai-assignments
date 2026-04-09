// Setup the floating button
const btn = document.createElement('button');
btn.id = 'chrome-rl-extension-btn';
btn.title = 'Add to Reading List';
btn.innerHTML = `<svg xmlns="http://www.w3.org/0000/svg" viewBox="0 0 24 24"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>`;
document.body.appendChild(btn);

// Setup Toast Notification
const toast = document.createElement('div');
toast.id = 'chrome-rl-toast';
document.body.appendChild(toast);

function showToast(message, isError = false) {
  toast.textContent = message;
  toast.style.backgroundColor = isError ? '#d32f2f' : '#323232';
  toast.classList.add('visible');
  setTimeout(() => toast.classList.remove('visible'), 3000);
}

// Hover State Management
let currentLink = null;
let hideTimeout = null;

// Helper to determine if we should show button for a link
function isValidTextLink(link) {
  return link.href && 
         link.href.startsWith('http') && 
         link.textContent.trim().length > 0;
}

document.addEventListener('mouseover', (e) => {
  const link = e.target.closest('a[href]');
  
  if (link && isValidTextLink(link)) {
    clearTimeout(hideTimeout);
    currentLink = link;
    
    const rect = link.getBoundingClientRect();
    
    // Position button at the top right corner of the link
    btn.style.left = `${rect.right + window.scrollX}px`;
    btn.style.top = `${rect.top + window.scrollY}px`;
    
    btn.classList.add('visible');
  } else if (e.target === btn || btn.contains(e.target)) {
    // Keep button visible if hovering over the button itself
    clearTimeout(hideTimeout);
  } else {
    // Mouse moved elsewhere, queue hiding
    triggerHide();
  }
});

document.addEventListener('mouseout', (e) => {
  const link = e.target.closest('a[href]');
  if ((link && isValidTextLink(link)) || e.target === btn || btn.contains(e.target)) {
    triggerHide();
  }
});

function triggerHide() {
  clearTimeout(hideTimeout);
  hideTimeout = setTimeout(() => {
    btn.classList.remove('visible');
    currentLink = null;
  }, 200); // Small delay to allow moving mouse from link to button
}

// Click Action
btn.addEventListener('click', (e) => {
  e.preventDefault();
  e.stopPropagation();
  
  if (!currentLink) return;

  const url = currentLink.href;
  const title = currentLink.textContent.trim() || document.title;

  // Send request to background worker
  chrome.runtime.sendMessage({ action: 'add_to_reading_list', url, title }, (response) => {
    if (chrome.runtime.lastError) {
      showToast("Extension context invalidated. Please reload the page.", true);
      return;
    }

    if (response && response.success) {
      showToast("✓ Added to Reading List!");
      btn.classList.remove('visible');
    } else {
      showToast(response?.error || "Failed to add. Ensure Chrome 120+.", true);
    }
  });
});
