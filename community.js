window.discussions = window.discussions || [];

window.addDiscussion = function addDiscussion() {
  const title = document.getElementById('discussion-title').value.trim();
  const body = document.getElementById('discussion-body').value.trim();
  const category = document.getElementById('discussion-category').value;

  if (!title || !body) {
    alert("Title and body are required!");
    return;
  }

  window.discussions.unshift({
    title, body, category, replies:[]
  });

  document.getElementById('discussion-title').value = '';
  document.getElementById('discussion-body').value = '';

  renderDiscussions();
};

window.renderDiscussions = function renderDiscussions() {
  const list = document.getElementById('discussions-list');
  const search = (document.getElementById('search') || {value:''}).value.trim().toLowerCase();
  list.innerHTML = '';
  window.discussions.forEach((d,i) => {
    if (
      !search || d.title.toLowerCase().includes(search) ||
      d.body.toLowerCase().includes(search) ||
      d.category.toLowerCase().includes(search)
    ) {
      const div = document.createElement('div');
      div.className = 'discussion-item';
      div.innerHTML = `
        <div class="discussion-item-title">
          <span class="discussion-item-category">${d.category}</span>
          ${d.title}
        </div>
        <div class="discussion-item-body">${d.body}</div>
        <div class="discussion-item-info">
          <span class="discussion-item-replycount">${d.replies.length} ${d.replies.length === 1 ? 'reply' : 'replies'}</span>
          <button class="discussion-item-viewbtn" type="button" data-index="${i}">View</button>
        </div>
      `;
      // Click card OR "View" both open modal, only one reply box at a time
      div.onclick = (e)=> {
        if (e.target.classList.contains('discussion-item-viewbtn')) return;
        openModal(i);
      };
      div.querySelector('.discussion-item-viewbtn').onclick = function(e){
        e.stopPropagation();
        openModal(i);
      };
      list.appendChild(div);
    }
  });
};

window.openModal = function openModal(index) {
  window.currentModalIndex = index;
  const d = window.discussions[index];
  document.getElementById('modal-title').innerText = d.title;
  document.getElementById('modal-category').innerText = d.category;
  document.getElementById('modal-body').innerText = d.body;
  renderReplies();
  document.getElementById('reply-text').value = ''; // Always clear reply field every time
  document.getElementById('modal-bg').style.display = 'block';
  document.getElementById('discussion-modal').style.display = 'block';
};

window.closeModal = function closeModal() {
  document.getElementById('modal-bg').style.display = 'none';
  document.getElementById('discussion-modal').style.display = 'none';
};

window.addReply = function addReply() {
  const textEl = document.getElementById('reply-text');
  const text = textEl.value.trim();
  if (!text) return;
  window.discussions[window.currentModalIndex].replies.push(text);
  textEl.value = ''; // Always clear textarea after posting
  renderReplies();
  renderDiscussions();
  textEl.blur(); // Removes focus from textarea
};

window.renderReplies = function renderReplies() {
  const replies = window.discussions[window.currentModalIndex].replies;
  const cont = document.getElementById('modal-replies');
  cont.innerHTML = replies.length
    ? replies.map(r=>`<div class="reply-bubble">${r}</div>`).join('')
    : `<div style="color:#6e8273;font-size:1em;">No replies yet.</div>`;
};

window.searchDiscussions = function searchDiscussions() {
  renderDiscussions();
};

window.renderDiscussions();
