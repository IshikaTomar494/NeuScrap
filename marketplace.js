// -------- TAB NAVIGATION --------
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.onclick = function() {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.getElementById(btn.getAttribute('data-tab')).classList.add('active');
    hideListing();
    if(btn.getAttribute('data-tab')==="profile") {
      renderProfileViewAll();
    }
    if(btn.getAttribute('data-tab')==="marketplace") {
      renderListings();
    }
  }
});

// -------- DATA --------
let listings = JSON.parse(localStorage.getItem('listings') || '[]');
let cart = JSON.parse(localStorage.getItem('cart') || '[]');
let profile = JSON.parse(localStorage.getItem('profile') || null);
let profilePic = localStorage.getItem('profilePic') || '';
let sentbox = JSON.parse(localStorage.getItem('sentbox') || '[]');

function saveListings() { localStorage.setItem('listings', JSON.stringify(listings)); }
function saveCart() { localStorage.setItem('cart', JSON.stringify(cart)); }
function saveProfile() { localStorage.setItem('profile', JSON.stringify(profile)); }
function saveProfilePic(pic) { profilePic = pic; localStorage.setItem('profilePic', pic); }
function saveSentbox() { localStorage.setItem('sentbox', JSON.stringify(sentbox)); }

// Render marketplace listings
function renderListings() {
  const row = document.getElementById('listingRow');
  const statListings = document.getElementById('statListings');
  const launchBox = document.getElementById('launchBox');
  row.innerHTML = '';
  statListings.textContent = listings.length;
  launchBox.style.display = listings.length ? 'none' : '';
  listings.forEach((item, i) => {
    const card = document.createElement('div');
    card.className = 'listing-card';
    card.onclick = () => showListing(i);
    card.innerHTML = `
      <div class="card-image">${item.photos[0] ? `<img src="${item.photos[0]}" style="width:100%;height:100%;object-fit:cover;border-radius:15px 15px 0 0;">` : `<div class="boxicon"></div>`}</div>
      <div class="card-badge badge-green">${item.condition}</div>
      <div class="card-main">
        <div class="card-title">${item.name}</div>
        <div class="card-price">&#8377;${item.price}</div>
        <div class="card-desc">${item.desc}</div>
        <div class="card-rating">
          <span class="stars">${"★".repeat(Math.floor(item.rating || 5))}${"☆".repeat(5 - Math.floor(item.rating || 5))}</span>
        </div>
        <div class="card-user">By ${item.seller}<span class="card-date">${item.date}</span></div>
      </div>
      <button class="fav-btn" onclick="toggleFav(event)">&#9825;</button>
    `;
    row.appendChild(card);
  });
}

// Renders the profile form or saved info
function renderProfile() {
  const el = document.getElementById('profileInfo');
  if (!profile) {
    el.innerHTML = `
      <form id="profileForm" class="profile-form">
        <div class="form-row">
          <div><label>Full Name</label><input type="text" id="profileName" placeholder="Your name" required></div>
          <div><label>Email</label><input type="email" id="profileEmail" placeholder="your@email.com" required></div>
        </div>
        <label>Shipping Address</label>
        <textarea rows="2" id="profileAddress" placeholder="Enter full address"></textarea>
        <div class="form-row">
          <div><label>City</label><input type="text" id="profileCity" placeholder="City"></div>
          <div><label>ZIP Code</label><input type="text" id="profileZip" placeholder="ZIP Code"></div>
        </div>
        <button class="btn-green" type="submit">Save Profile</button>
      </form>`;

    const form = document.getElementById('profileForm');
    form.addEventListener('submit', e => {
      e.preventDefault();
      profile = {
        name: form.profileName.value.trim(),
        email: form.profileEmail.value.trim(),
        address: form.profileAddress.value.trim(),
        city: form.profileCity.value.trim(),
        zip: form.profileZip.value.trim()
      };
      saveProfile();
      renderProfileViewAll();
    });

  } else {
    el.innerHTML = `
      <div style="margin-bottom:18px;">
        <div style="font-weight:700;font-size:1.19em;">${profile.name}</div>
        <div style="color:#8397aa;font-size:.97em;">${profile.email}</div>
      </div>
      <div style="color:#3a4b61;font-size:1.01em;margin-bottom:5px;">
        <b>Address:</b> ${profile.address}, ${profile.city} ${profile.zip}
      </div>
      <button class="btn-green" id="editProfileBtn" style="margin-right:1em;">Edit</button>
      <button class="btn-red" id="deleteProfileBtn">Delete</button>
    `;
    document.getElementById('editProfileBtn').onclick = () => {
      profile = null;
      saveProfile();
      renderProfileViewAll();
    };
    document.getElementById('deleteProfileBtn').onclick = () => {
      if(confirm("Delete profile and information?")) {
        profile = null;
        saveProfile();
        renderProfileViewAll();
      }
    };
  }
}

// Render all profile tabs at once
function renderProfileViewAll() {
  renderProfile();
  renderProfileListingsCard();
  renderProfileCartCard();
  renderProfileMessagesCard();
}

// Render profile listings with full info
function renderProfileListingsCard() {
  const el = document.getElementById('profileListingsCard');
  if (!profile) {
    el.innerHTML = `<div class="profilebox-main-align"><div class="profilebox-message">Please set your profile first.</div></div>`;
    return;
  }
  const ownListings = listings.filter(l => l.seller === profile.name);
  if (!ownListings.length) {
    el.innerHTML = `
      <div class="profilebox-main-align">
        <div class="profilebox-message">You don't have any active listings yet</div>
        <button class="profilebox-action-btn" onclick="document.querySelector('[data-tab=sell]').click()">Create Your First Listing</button>
      </div>`;
  } else {
    el.innerHTML = ownListings.map(l => `
      <div class="profile-list-row" style="flex-direction: column; align-items: flex-start; gap:.4em;">
        <div style="font-size:1.2em; font-weight:700; color:#127c50;">
          ${l.name} - ₹${l.price}
        </div>
        <div style="color:#435053;">${l.desc}</div>
        <div style="font-size:.9em; color:#626a72;">Condition: ${l.condition}</div>
      </div>`).join('');
  }
}

// Render cart with Remove and Buy buttons and total price
function renderProfileCartCard() {
  const el = document.getElementById('profileCartCard');
  if (!profile) {
    el.innerHTML = `<div class="profilebox-main-align"><div class="profilebox-message">Please set your profile first.</div></div>`;
    return;
  }
  if (!cart.length) {
    el.innerHTML = `<div class="profilebox-main-align">
      <div class="profilebox-message">Your cart is empty. Start adding components you want to purchase!</div>
    </div>`;
    return;
  }
  let sum = 0;
  el.innerHTML = cart.map((id, idx) => {
    let prod = listings[id];
    if (!prod) return '';
    sum += parseFloat(prod.price);
    return `
      <div class="profile-list-row" style="justify-content: flex-start; gap: 12px;">
        <span>${prod.name} <span style="color:#127c50;">&#8377;${prod.price}</span></span>
        <button class="cart-remove profilebox-action-btn" style="background:#e1534e;" onclick="removeFromCart(${idx})">Remove</button>
        <button class="cart-buy profilebox-action-btn" style="background:#127c50;" onclick="openPaymentPlans(${idx})">Buy</button>
      </div>
    `;
  }).join('') + `<div style="margin:1.5em 0 0 10px;font-size:1.14em;font-weight:600;">
    Total: ₹${sum.toFixed(2)}
  </div>`;
  el.style.display = 'block';
}
window.removeFromCart = function(idx) {
  cart.splice(idx, 1);
  saveCart();
  renderProfileCartCard();
  renderProfileViewAll();
}

// Favorite toggle
window.toggleFav = function(e) {
  e.stopPropagation();
  let btn = e.currentTarget;
  btn.innerHTML = btn.innerHTML === '&#9825;' ? '&#10084;' : '&#9825;';
  btn.classList.toggle('favd');
};

// Listing Modal
const listingModal = document.getElementById('listingModal');
let currentListing = null;

function showListing(index) {
  currentListing = index;
  const item = listings[index];
  document.getElementById('badgeType').textContent = item.type || "Component";
  document.getElementById('modalTitle').textContent = item.name;
  document.getElementById('modalRating').innerHTML = `
    <span class="stars">${"★".repeat(Math.floor(item.rating || 5))}${"☆".repeat(5 - Math.floor(item.rating || 5))}</span>`;
  document.getElementById('modalDesc').textContent = item.desc;
  document.getElementById('modalMeta').innerHTML = `
    <div>Condition <b>${item.condition}</b></div>
    <div>Posted <b>${item.date}</b></div>
    <div>Seller <b>${item.seller}</b></div>`;
  document.getElementById('modalPrice').innerHTML = `&#8377;${item.price}`;
  document.getElementById('modalContactTitle').textContent = "Contact " + item.seller;

  document.getElementById('mainModalImg').innerHTML = item.photos[0]
    ? `<img src="${item.photos[0]}" style="width:100%;height:100%;object-fit:cover;border-radius:13px;">`
    : `<div class="boxicon"></div>`;

  const modalGallery = document.getElementById('modalGallery');
  modalGallery.innerHTML = '';
  (item.photos || []).forEach(ph => {
    const div = document.createElement('div');
    div.className = 'modal-img';
    div.innerHTML = ph
      ? `<img src="${ph}" style="width:100%;height:100%;object-fit:cover;border-radius:13px;">`
      : `<div class="boxicon"></div>`;
    modalGallery.appendChild(div);
  });

  document.getElementById('listingModal').style.display = 'flex';
  document.getElementById('listingModal').classList.add('active');

  // Add to cart
  document.getElementById('addToCartBtn').onclick = () => {
    if (!cart.includes(index)) {
      cart.push(index);
      saveCart();
      renderProfileCartCard();
    }
    hideListing();
  };

  // Send message
  document.getElementById('sendMessageBtn').onclick = () => {
    const text = document.getElementById('modalMessageTextarea').value.trim();
    if (!text) return alert('Enter a message before sending.');
    if (!item.messages) item.messages = [];
    item.messages.push({
      text, time: new Date().toLocaleString(), sender: profile?.name || "Anonymous", recipient: item.seller
    });
    saveListings();
    sentbox.push({ text, time: new Date().toLocaleString(), to: item.seller, listing: item.name });
    saveSentbox();
    document.getElementById('modalMessageTextarea').value = '';
    alert('Message sent!');
    renderProfileMessagesCard();
  };

  // Delete listing
  document.getElementById('deleteListingBtn').onclick = () => {
    if (confirm("Delete listing?")) {
      if (cart.includes(index)) {
        cart = cart.filter(id => id !== index);
        saveCart();
        renderProfileCartCard();
      }
      listings.splice(index, 1);
      saveListings();
      renderListings();
      hideListing();
      renderProfileListingsCard();
    }
  };
}

function hideListing() {
  document.getElementById('listingModal').style.display = 'none';
  document.getElementById('listingModal').classList.remove('active');
  currentListing = null;
}

// Sell form submit
document.getElementById('sellForm').onsubmit = function(e) {
  e.preventDefault();
  const name = document.getElementById('componentName').value.trim();
  if (listings.some(l => l.name.toLowerCase() === name.toLowerCase())) {
    return alert("You already have a listing with this name.");
  }
  const desc = document.getElementById('componentDesc').value.trim();
  const price = document.getElementById('price').value.trim();
  const cond = document.getElementById('condition').value;
  const photosFiles = document.getElementById('componentPhotos').files;
  let photos = [];
  let promises = [];
  for (let f of photosFiles) {
    const reader = new FileReader();
    const p = new Promise(resolve => {
      reader.onload = e => resolve(e.target.result);
      reader.readAsDataURL(f);
    });
    promises.push(p);
  }
  Promise.all(promises).then(data => {
    photos = data.length ? data : [''];
    const seller = profile?.name || "Anonymous";
    const date = new Date().toLocaleDateString();
    listings.push({ name, desc, price: parseFloat(price).toFixed(2), condition: cond, photos, seller, date, rating: 5, reviews: 0, type: cond, messages: [] });
    saveListings();
    document.querySelector('[data-tab="marketplace"]').click();
    renderListings();
    renderProfileListingsCard();
    renderProfileCartCard();
    renderProfileMessagesCard();
    document.getElementById('sellForm').reset();
    document.getElementById('fileUploadArea').style.background = '#f4f6fa';
  });
};

// Drag and drop for file uploads
const uploadArea = document.getElementById('fileUploadArea');
uploadArea.addEventListener('dragover', e => { e.preventDefault(); uploadArea.style.background = '#e6f6eb'; });
uploadArea.addEventListener('dragleave', e => { e.preventDefault(); uploadArea.style.background = '#f4f6fa'; });
uploadArea.addEventListener('drop', e => {
  e.preventDefault();
  uploadArea.style.background = '#f4f6fa';
  document.getElementById('componentPhotos').files = e.dataTransfer.files;
});

// Messages render with delete and reply buttons + reply handling
function renderProfileMessagesCard() {
  const el = document.getElementById('profileMessagesCard');
  if (!profile) {
    el.innerHTML = `<div class="profilebox-main-align"><div class="profilebox-message">Please set profile to view messages.</div></div>`;
    return;
  }
  const seller = profile.name;
  const sentbox = JSON.parse(localStorage.getItem('sentbox') || '[]');
  let rows = '';
  let found = false;

  listings.forEach(listing => {
    if (listing.seller === seller && Array.isArray(listing.messages)) {
      listing.messages.forEach((msg, idx) => {
        found = true;
        rows += `<div class="profile-list-row" style="flex-direction: column; align-items: flex-start; gap:.2em;">
          <strong>${listing.name}</strong>
          <span style="color:#7c8a9c;font-size:.9em;">from: ${msg.sender || "Anonymous"}</span>
          <div style="font-weight:400;">${msg.text}</div>
          <div style="font-size:.8em;color:#bababa;">${msg.time}</div>
          <div>
            <button onclick="toggleReplyBox(${idx}, 'inbox', '${listing.name}')" style="margin-right:10px;">Reply</button>
            <button onclick="deleteMessage('inbox', ${idx}, '${listing.name}')" style="background:#e94e4e;color:white;">Delete</button>
          </div>`;

        if (msg.replies && msg.replies.length) {
          msg.replies.forEach(reply => {
            rows += `<div style="margin-left: 20px; font-style: italic; color: #555;">
              <div>${reply.text}</div>
              <div style="font-size:.75em; color:#999;">${reply.time} - ${reply.sender || 'You'}</div>
            </div>`;
          });
        }

        rows += `</div>`;
      });
    }
  });

  if (sentbox && profile.name) {
    sentbox.filter(msg => msg.to !== seller).forEach((msg, idx) => {
      found = true;
      rows += `<div class="profile-list-row" style="flex-direction: column; align-items: flex-start; gap:.2em;">
        <strong>${msg.listing}</strong>
        <span style="color:#127c50;font-size:.9em;">to: ${msg.to}</span>
        <div style="font-weight:400;">${msg.text}</div>
        <div style="font-size:.8em;color:#bababa;">${msg.time}</div>
        <div>
          <button onclick="toggleReplyBox(${idx}, 'sent')" style="margin-right:10px;">Reply</button>
          <button onclick="deleteMessage('sent', ${idx})" style="background:#e94e4e;color:white;">Delete</button>
        </div>`;

      if (msg.replies && msg.replies.length) {
        msg.replies.forEach(reply => {
          rows += `<div style="margin-left: 20px; font-style: italic; color: #555;">
            <div>${reply.text}</div>
            <div style="font-size:.75em; color:#999;">${reply.time} - ${reply.sender || 'You'}</div>
          </div>`;
        });
      }
      rows += `</div>`;
    });
  }
  if (!found) {
    el.innerHTML = `<div class="profilebox-main-align">
      <div class="profilebox-message">No messages yet from your listings or to others. Messages will appear here.</div>
    </div>`;
  } else {
    el.innerHTML = rows;
  }
}

let activeReplyMessageId = null;
function toggleReplyBox(idx, boxType, listingName = null) {
  activeReplyMessageId = { idx, boxType, listingName };
  const el = document.getElementById('profileMessagesCard');
  const existing = document.querySelectorAll('.reply-box');
  existing.forEach(box => box.remove());
  let messageDivs = el.querySelectorAll('.profile-list-row');
  if(idx >= messageDivs.length) return;
  const replyBox = document.createElement('div');
  replyBox.className = 'reply-box';
  replyBox.style.margin = '10px 0 15px 20px';
  replyBox.innerHTML = `
    <textarea id="replyTextarea" rows="3" placeholder="Type your reply"></textarea><br/>
    <button id="sendReplyBtn">Send Reply</button>
    <button id="cancelReplyBtn" style="margin-left:10px;">Cancel</button>
  `;
  messageDivs[idx].appendChild(replyBox);
  document.getElementById('sendReplyBtn').onclick = () => {
    const replyText = document.getElementById('replyTextarea').value.trim();
    if (!replyText) return alert('Enter reply text to send.');
    const time = new Date().toLocaleString();
    const sender = profile?.name || 'You';
    if (boxType === 'inbox') {
      const listing = listings.find(l => l.name === listingName && l.seller === profile.name);
      if (!listing) return alert('Listing not found for reply.');
      if (!listing.messages[idx].replies) listing.messages[idx].replies = [];
      listing.messages[idx].replies.push({ text: replyText, time, sender });
      saveListings();
    } else if (boxType === 'sent') {
      if (!sentbox[idx].replies) sentbox[idx].replies = [];
      sentbox[idx].replies.push({ text: replyText, time, sender });
      saveSentbox();
    }
    renderProfileMessagesCard();
  };
  document.getElementById('cancelReplyBtn').onclick = () => {
    replyBox.remove();
  };
}

// Delete message handler
window.deleteMessage = function(type, index, listingName = '') {
  if (type === 'inbox') {
    const listing = listings.find(l => l && l.name === listingName && l.seller === profile.name);
    if(!listing) return;
    if(!listing.messages || index < 0 || index >= listing.messages.length) return;
    listing.messages.splice(index, 1);
    saveListings();
  } else if (type === 'sent') {
    if (index < 0 || index >= sentbox.length) return;
    sentbox.splice(index, 1);
    saveSentbox();
  }
  renderProfileMessagesCard();
};

// Buy button payment plans modal
function openPaymentPlans(cartIndex) {
  const existingModal = document.getElementById('paymentModalOverlay');
  if(existingModal) existingModal.remove();
  const price = listings[cartIndex]?.price || 'N/A';
  const modalHtml = `
    <div id="paymentModalOverlay" style="position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.5);display:flex;justify-content:center;align-items:center;z-index:10000;">
      <div style="background:#fff;padding:20px;max-width:400px;width:90%;border-radius:12px;box-shadow:0 2px 12px rgba(0,0,0,0.2);">
        <h2>Select Payment Plan</h2>
        <select id="paymentPlanSelect" style="width:100%;font-size:1em;padding:10px;margin:15px 0;">
          <option value="full">Full Payment - ₹${price}</option>
          <option value="emi3">3 Months EMI</option>
          <option value="emi6">6 Months EMI</option>
        </select>
        <div style="text-align:right;">
          <button id="cancelPaymentBtn" style="margin-right:10px;padding:8px 16px;border:none;background:#eee;border-radius:7px;cursor:pointer;">Cancel</button>
          <button id="confirmPaymentBtn" style="padding:8px 16px;border:none;background:#127c50;color:#fff;border-radius:7px;cursor:pointer;">Confirm</button>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHtml);
  document.getElementById('cancelPaymentBtn').onclick = () => {
    document.getElementById('paymentModalOverlay').remove();
  };
  document.getElementById('confirmPaymentBtn').onclick = () => {
    const selectedPlan = document.getElementById('paymentPlanSelect').value;
    alert(`You have selected the payment plan: ${selectedPlan}. Payment processing is not implemented.`);
    document.getElementById('paymentModalOverlay').remove();
  };
};
window.rateStar = function(el, rating) {
  if(currentListing === null) return;

  rating = Math.min(Math.max(rating,1),5);
  const stars = el.parentElement.querySelectorAll('.star');

  stars.forEach((star, idx)=> {
    if(idx < rating){
      star.classList.add('selected');
      star.textContent = '★';
    } else {
      star.classList.remove('selected');
      star.textContent = '☆';
    }
  });

  if(!listings[currentListing]) return;

  listings[currentListing].rating = rating;
  listings[currentListing].reviews = (listings[currentListing].reviews || 0) + 1;
  saveListings();

  // Update modal rating number display
  const starsHtml = "★".repeat(rating) + "☆".repeat(5 - rating);
  document.getElementById('modalRating').innerHTML =
    `<span class="stars">${starsHtml}</span> <span style="font-size:1em; color:#444; margin-left:8px;">
      ${rating.toFixed(1)} (${listings[currentListing].reviews} reviews)
    </span>`;

  renderListings();
};
