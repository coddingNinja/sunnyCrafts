document.addEventListener("DOMContentLoaded", () => {
  const addBtn = document.getElementById("add-block");
  const container = document.getElementById("expense-block");
  const submitBtn = document.querySelector('.submit-btn:last-child');
  const form = document.querySelector('.form');

  submitBtn.addEventListener("click", () => {
    if (form.reportValidity()) {
      form.submit();
    }
  });

  const current_date = new Date();
  let month = String(current_date.getMonth() + 1).padStart(2, '0');
  let day = String(current_date.getDate()).padStart(2, '0');
  let year = current_date.getFullYear();
  const formatted_date = `${year}-${month}-${day}`;

  const formTemplate = container.querySelector(".form-group");

  function updateBlockNumbers() {
    const blocks = container.querySelectorAll('.form-group');
    blocks.forEach((block, index) => {
      const titleElement = block.querySelector('.block-title');
      if (titleElement) {
        titleElement.textContent = `Issue ${index + 1}`;
      }
      const deleteBtn = block.querySelector('.delete-button');
      if (deleteBtn) {
        deleteBtn.style.display = index === 0 ? 'none' : 'inline-block';
      }
    });
  }

  addBtn.addEventListener("click", () => {
    const newBlock = formTemplate.cloneNode(true);

    if (!newBlock.querySelector('.block-header')) {
      const blockHeader = document.createElement('div');
      blockHeader.className = 'block-header';
      blockHeader.innerHTML = `
        <div class="block-title">Issue</div>
        <button type="button" class="delete-button .btn-danger">❌ Delete</button>
      `;
      newBlock.insertBefore(blockHeader, newBlock.firstChild);
    }

    // clear all inputs
    newBlock.querySelectorAll("input, textarea, select").forEach(el => {
      if (el.tagName === "SELECT") {
        el.selectedIndex = 0;
      } else if (el.type === "date") {
        el.value = formatted_date;
      } else {
        el.value = "";
      }
    });

    // Clear suggestions in the new block
    const suggestionBox = newBlock.querySelector(".suggestions");
    if (suggestionBox) {
      suggestionBox.innerHTML = '';
      suggestionBox.classList.add("d-none");
    }
    bindRawSearch(newBlock);
    const deleteButton = newBlock.querySelector('.delete-button');
    if (deleteButton) {
      deleteButton.addEventListener("click", () => {
        newBlock.remove();
        updateBlockNumbers();
      });
    }

    container.appendChild(newBlock);
    updateBlockNumbers();
  });

  updateBlockNumbers();

  
  function bindRawSearch(block) {
    const rawInput = block.querySelector(".raw-input");
    const suggestionBox = block.querySelector(".suggestions");

    if (!rawInput || !suggestionBox) return;

  
    document.addEventListener("click", (e) => {
      if (!block.contains(e.target)) {
        suggestionBox.classList.add("d-none");
      }
    });

    
    rawInput.addEventListener("keyup", async (e) => {
      let content = rawInput.value.trim();
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const items = suggestionBox.querySelectorAll('.suggestion-item');
        if (items.length === 0) return;

        let selected = suggestionBox.querySelector('.suggestion-item.selected');
        if (selected) {
          selected.classList.remove('selected');
          selected.style.backgroundColor = '';
        }
        
        let index = selected ? Array.from(items).indexOf(selected) : -1;
        if (e.key === 'ArrowDown') {
          index = Math.min(index + 1, items.length - 1);
        } else {
          index = Math.max(index - 1, 0);
        }
        
        if (items[index]) {
          items[index].classList.add('selected');
          items[index].style.backgroundColor = '#e3f2fd';
          items[index].scrollIntoView({ block: 'nearest' });
        }
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        const selected = suggestionBox.querySelector('.suggestion-item.selected');
        if (selected) {
          rawInput.value = selected.textContent;
          suggestionBox.innerHTML = "";
          suggestionBox.classList.add("d-none");
        }
        return;
      }
      // Handle Escape key
      if (e.key === 'Escape') {
        suggestionBox.classList.add("d-none");
        return;
      }
      if (['ArrowDown', 'ArrowUp', 'Enter', 'Escape'].includes(e.key)) {
        return;
      }

    
      if (content.length < 2) {
        suggestionBox.innerHTML = '';
        suggestionBox.classList.add("d-none");
        return;
      }

      suggestionBox.classList.remove("d-none");
      suggestionBox.innerHTML = '<div class="suggestion-item">Searching...</div>';

      try {
        const res = await fetch(`/api/raw-maters?search=${encodeURIComponent(content)}`);
        if (res.ok) {
          const data = await res.json();
          suggestionBox.innerHTML = "";
          
          if (data.length === 0) {
            suggestionBox.innerHTML = '<div class="suggestion-item text-muted">No results found</div>';
            return;
          }
          
          data.forEach((item, index) => {
            const div = document.createElement("div");
            div.textContent = item.name;
            div.classList.add("suggestion-item", "list-group-item", "list-group-item-action");
            
          
            div.addEventListener("mouseenter", () => {
              suggestionBox.querySelectorAll('.suggestion-item').forEach(el => {
                el.classList.remove('selected');
                el.style.backgroundColor = '';
              });
              div.style.backgroundColor = '#e3f2fd';
              div.classList.add('selected');
            });

            div.addEventListener("mouseleave", () => {
              div.style.backgroundColor = '';
              div.classList.remove('selected');
            });

            div.addEventListener("click", (e) => {
              e.preventDefault();
              rawInput.value = item.name;
              suggestionBox.innerHTML = "";
              suggestionBox.classList.add("d-none");
              rawInput.focus();
            });
            
            suggestionBox.appendChild(div);
          });
        } else {
          suggestionBox.innerHTML = '<div class="suggestion-item text-danger">Error loading suggestions</div>';
        }
      } catch (error) {
        console.log("Fetch error:", error);
        suggestionBox.innerHTML = '<div class="suggestion-item text-danger">Network error occurred</div>';
      }
    });

    
    rawInput.addEventListener("focus", () => {
      if (rawInput.value.trim().length >= 2) {
        suggestionBox.classList.remove("d-none");
      }
    });

   
    rawInput.addEventListener("keydown", (e) => {
      if (e.key === 'Enter' && !suggestionBox.classList.contains('d-none')) {
        e.preventDefault();
      }
    });
  }

  const initialDateInput = formTemplate.querySelector('.issue-date');
  if (initialDateInput) {
    initialDateInput.value = formatted_date;
  }

  bindRawSearch(formTemplate);
});