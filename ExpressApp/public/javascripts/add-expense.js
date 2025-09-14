document.addEventListener("DOMContentLoaded", () => {
  const addBtn = document.getElementById("add-block");
  const container = document.getElementById("expense-block");
  const submitBtn = document.querySelector('.submit-btn:last-child');
  const form = document.querySelector('.form');



  submitBtn.addEventListener("click",()=>{
    if(form.reportValidity()){
      form.submit()
      form.em
    }
    
  })
  
  const current_date = new Date();
  

  let month = current_date.getMonth() + 1;
  let day = current_date.getDate();
  let year = current_date.getFullYear();
  if (month < 10) month = `0${month}`;
  if (day < 10) day = `0${day}`;
  const formatted_date = `${year}-${month}-${day}`;

  const initialDateInput = container.querySelector("#Expense-Date");
  if (initialDateInput) initialDateInput.value = formatted_date;

  const expenseFormTemplate = container.querySelector(".form-group");

  function updateBlockNumbers() {
    const blocks = container.querySelectorAll('.form-group');
    blocks.forEach((block, index) => {
     
      const titleElement = block.querySelector('.block-title');
      if (titleElement) {
        titleElement.textContent = `Expense ${index + 1}`;
      }
      
     
      const deleteBtn = block.querySelector('.delete-button');
      if (deleteBtn) {
        if (index === 0) {
          deleteBtn.style.display = 'none';
        } else {
          deleteBtn.style.display = 'inline-block';
        }
      }
    });
  }

  addBtn.addEventListener("click", () => {
   
    const newBlock = expenseFormTemplate.cloneNode(true);

   
    if (!newBlock.querySelector('.block-header')) {
      const blockHeader = document.createElement('div');
      blockHeader.className = 'block-header';
      blockHeader.innerHTML = `
        <div class="block-title">Expense</div>
        <button type="button" class="delete-button">❌ Delete</button>
      `;
      newBlock.insertBefore(blockHeader, newBlock.firstChild);
    }

   
    newBlock.querySelectorAll("input, textarea, select").forEach(el => {
      if (el.tagName === "SELECT") {
        el.selectedIndex = 0;
      } else if (el.type === "date") {
        el.value = formatted_date; 
      } else {
        el.value = "";
      }
    });

   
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
});