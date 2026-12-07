const STORAGE_BOOKS = "bookbridge_books_v1";
const STORAGE_REQUESTS = "bookbridge_requests_v1";
const starterBooks = [
  {id:"seed1",title:"Atomic Habits",author:"James Clear",category:"Self-help",condition:"Good",owner:"Aarav",email:"aarav@example.com",note:"A useful book for building good habits."},
  {id:"seed2",title:"Clean Code",author:"Robert C. Martin",category:"Technology",condition:"Like new",owner:"Meera",email:"meera@example.com",note:"Great for programming learners."},
  {id:"seed3",title:"The Alchemist",author:"Paulo Coelho",category:"Literature",condition:"Used",owner:"Kavin",email:"kavin@example.com",note:"A much-loved fiction book."},
  {id:"seed4",title:"A Brief History of Time",author:"Stephen Hawking",category:"Science",condition:"Good",owner:"Nila",email:"nila@example.com",note:"Science and space."},
  {id:"seed5",title:"The Lean Startup",author:"Eric Ries",category:"Business",condition:"Like new",owner:"Rithik",email:"rithik@example.com",note:"Business ideas and learning."},
  {id:"seed6",title:"Deep Work",author:"Cal Newport",category:"Self-help",condition:"Good",owner:"Divya",email:"divya@example.com",note:"Productivity and focus."}
];
let books = read(STORAGE_BOOKS, starterBooks);
let requests = read(STORAGE_REQUESTS, []);
const $ = id => document.getElementById(id);
function read(key, fallback){try{const data=localStorage.getItem(key);return data?JSON.parse(data):fallback}catch{return fallback}}
function save(){localStorage.setItem(STORAGE_BOOKS,JSON.stringify(books));localStorage.setItem(STORAGE_REQUESTS,JSON.stringify(requests))}
function escapeHTML(value){return String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]))}
function notify(message){const toast=$("toast");toast.textContent=message;toast.classList.add("show");clearTimeout(notify.timer);notify.timer=setTimeout(()=>toast.classList.remove("show"),2600)}
function render(){
  const term=$("searchInput").value.trim().toLowerCase(),category=$("categoryFilter").value;
  const filtered=books.filter(b=>(category==="All"||b.category===category)&&[b.title,b.author,b.owner,b.category].some(v=>v.toLowerCase().includes(term)));
  $("bookGrid").innerHTML=filtered.map((b,i)=>`<article class="book-card"><div class="cover c${(i%6)+1}"><span>BOOKBRIDGE EDITION</span><strong>${escapeHTML(b.title)}</strong><small>${escapeHTML(b.category.toUpperCase())}</small></div><div class="book-info"><span class="category">${escapeHTML(b.category)}</span><h3>${escapeHTML(b.title)}</h3><p class="author">by ${escapeHTML(b.author)}</p><span class="condition">${escapeHTML(b.condition)} condition</span><div class="card-bottom"><span class="owner">By ${escapeHTML(b.owner)}</span><button class="primary request-btn" data-id="${escapeHTML(b.id)}">Request</button></div></div></article>`).join("");
  $("visibleCount").textContent=`${filtered.length} ${filtered.length===1?"book":"books"}`;
  $("emptyState").classList.toggle("hidden",filtered.length!==0);
  $("bookCount").textContent=books.length;
  $("requestCount").textContent=requests.length;
  $("myBookList").innerHTML=books.filter(b=>!String(b.id).startsWith("seed")).map(b=>`<div class="activity-item"><strong>${escapeHTML(b.title)}</strong><span>${escapeHTML(b.category)}</span></div>`).join("")||"<p>You have not listed any books yet.</p>";
  $("myRequestList").innerHTML=requests.map(r=>`<div class="activity-item"><strong>${escapeHTML(r.bookTitle)}</strong><span>Sent</span></div>`).join("")||"<p>You have not sent any requests yet.</p>";
}
function openBookDialog(){$("bookDialog").showModal()}
$("addBookTop").addEventListener("click",openBookDialog);
$("addBookHero").addEventListener("click",openBookDialog);
document.querySelectorAll("[data-close]").forEach(btn=>btn.addEventListener("click",()=>$(btn.dataset.close).close()));
$("searchInput").addEventListener("input",render);
$("categoryFilter").addEventListener("change",render);
$("bookGrid").addEventListener("click",e=>{
 const btn=e.target.closest(".request-btn");if(!btn)return;
 const book=books.find(b=>b.id===btn.dataset.id);if(!book)return;
 $("requestBookName").textContent=`${book.title} — ${book.author}`;
 $("requestForm").elements.bookId.value=book.id;
 $("requestDialog").showModal();
});
$("bookForm").addEventListener("submit",e=>{
 e.preventDefault();const form=e.currentTarget;if(!form.reportValidity())return;
 const d=Object.fromEntries(new FormData(form).entries());
 books.unshift({id:"book_"+Date.now(),...d});save();render();form.reset();$("bookDialog").close();notify("Your book was added to the community shelf!");
});
$("requestForm").addEventListener("submit",e=>{
 e.preventDefault();const form=e.currentTarget;if(!form.reportValidity())return;
 const d=Object.fromEntries(new FormData(form).entries());const book=books.find(b=>b.id===d.bookId);if(!book)return;
 requests.unshift({id:"req_"+Date.now(),bookId:book.id,bookTitle:book.title,requester:d.requester,email:d.requesterEmail,message:d.message});
 save();render();form.reset();$("requestDialog").close();notify("Exchange request saved successfully!");
});
render();
