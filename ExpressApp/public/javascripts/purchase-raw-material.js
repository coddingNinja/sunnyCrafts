document.addEventListener("DOMContentLoaded", () => {
    const rawMaterial = document.getElementById("rawMaterial");
    const dealer = document.getElementById("dealer");
    const suggestion = document.getElementById("suggestions");
    const suggestion_dealer = document.getElementById("suggestions2");
    rawMaterial.addEventListener("keyup", async () => {
        let content = rawMaterial.value.trim();
        if (content.length < 2) {
            suggestion.innerHTML = '';
            suggestion.classList.add("d-none")
            return;
        }
        suggestion.classList.remove("d-none")
        suggestion.classList.add("d-block")
        try {
            const res = await fetch(`/api/raw-maters?search=${encodeURIComponent(content)}`);
            if (res.ok) {
                console.log("in fetch");

                const data = await res.json();

                suggestion.innerHTML = "";
                data.forEach(item => {
                    const div = document.createElement("div");
                    div.textContent = item.name;
                    div.classList.add("w-100", "border", "border-dark", "gap-2")
                    div.addEventListener("click", () => {
                        rawMaterial.value = item.name;
                        suggestion.innerHTML = "";
                        suggestion.classList.add("d-none")
                    });
                    suggestion.appendChild(div);
                });
            } else {
                console.log("Error fetching data:", res.status);
            }
        } catch (error) {
            console.log("Fetch error:", error);
        }
    });
    dealer.addEventListener("keyup", async () => {
        let constent = dealer.value.trim();
        if (constent.length < 2) {
            suggestion_dealer.innerHTML = '';
            suggestion_dealer.classList.add("d-none")
            return;
        }
        suggestion_dealer.classList.remove("d-none")
        suggestion_dealer.classList.add("d-block")
        console.log(constent)
        try {
            const response = await fetch(`/api/get-dealer?search=${encodeURIComponent(constent)}`);
            if (response.ok) {
                const data = await response.json();
                suggestion_dealer.innerHTML = "";
                data.forEach(item => {
                    const div = document.createElement("div");
                    div.textContent = item.name;
                    div.classList.add("w-100", "border", "border-dark", "gap-2")
                    div.addEventListener("click", () => {
                        dealer.value = item.name;
                        suggestion_dealer.innerHTML = "";
                        suggestion_dealer.classList.add("d-none")
                    });
                    suggestion_dealer.appendChild(div);
                });
            }
            else{
                suggestion_dealer.style.display="none"
                 alert("somthing went wrong")
            }
        } catch (error) {
            alert("somthing went roeng")
        }


    })

     const priceInput = document.getElementById("price");
  const quantityInput = document.getElementById("quantity");
  const totalInput = document.getElementById("total");

  function calculateTotal() {
    const price = parseFloat(priceInput.value) || 0;
    const quantity = parseFloat(quantityInput.value) || 0;
    totalInput.value = (price * quantity).toFixed(2); 
  }

  priceInput.addEventListener("input", calculateTotal);
  quantityInput.addEventListener("input", calculateTotal);

});