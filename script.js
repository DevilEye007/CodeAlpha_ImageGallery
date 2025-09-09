// Basic gallery logic: filtering, lightbox open/close, next/prev
    (function(){
      const gallery = document.getElementById('gallery');
      const cards = Array.from(gallery.querySelectorAll('.card'));
      const filters = Array.from(document.querySelectorAll('.filters button'));

      const lb = document.getElementById('lightbox');
      const lbImage = document.getElementById('lbImage');
      const lbCaption = document.getElementById('lbCaption');
      const closeBtn = document.getElementById('closeBtn');
      const prevBtn = document.getElementById('prevBtn');
      const nextBtn = document.getElementById('nextBtn');
      const prevArea = document.getElementById('prevArea');
      const nextArea = document.getElementById('nextArea');

      let currentIndex = -1;
      let visibleCards = cards.slice(); // cards currently shown after filter

      // Filter handling
      filters.forEach(btn=>{
        btn.addEventListener('click', ()=>{
          filters.forEach(b=>b.classList.remove('active'));
          btn.classList.add('active');
          applyFilter(btn.dataset.filter);
        })
      })

      function applyFilter(filter){
        visibleCards = [];
        cards.forEach((card, idx)=>{
          const cat = card.dataset.category;
          const show = (filter === 'all') || (cat === filter);
          card.style.display = show ? '' : 'none';
          if(show) visibleCards.push(card);
        });
        // reset current index if necessary
        if(!visibleCards.includes(cards[currentIndex])){
          currentIndex = -1;
        }
      }

      // Open lightbox for a clicked card
      cards.forEach((card, index)=>{
        card.addEventListener('click', ()=>openLightbox(index));
        // keyboard accessibility: open with Enter or Space
        card.setAttribute('tabindex','0');
        card.addEventListener('keydown', (e)=>{
          if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(index); }
        })
      })

      function openLightbox(index){
        // map index to visible index if filtered
        const shownIndexes = cards.map((c,i)=>visibleCards.includes(c)?i:null).filter(i=>i!==null);
        if(visibleCards.length === 0){ return; }

        // set currentIndex to the index within the original cards array
        currentIndex = index;
        // if the clicked card is hidden by filter, open first visible
        if(getComputedStyle(cards[currentIndex]).display === 'none'){
          currentIndex = cards.indexOf(visibleCards[0]);
        }

        updateLightbox();
        lb.classList.add('show');
        lb.setAttribute('aria-hidden','false');
        document.body.style.overflow = 'hidden';
      }

      function closeLightbox(){
        lb.classList.remove('show');
        lb.setAttribute('aria-hidden','true');
        document.body.style.overflow = '';
      }

      function updateLightbox(){
        const card = cards[currentIndex];
        const img = card.querySelector('img');
        lbImage.src = img.src;
        lbImage.alt = img.alt || '';
        lbCaption.textContent = card.querySelector('.meta').textContent || '';
      }

      function showNext(){
        if(currentIndex < 0) return;
        // find next visible card index
        let i = currentIndex;
        do{ i = (i + 1) % cards.length; } while(getComputedStyle(cards[i]).display === 'none' && i !== currentIndex);
        currentIndex = i;
        updateLightbox();
      }
      function showPrev(){
        if(currentIndex < 0) return;
        let i = currentIndex;
        do{ i = (i - 1 + cards.length) % cards.length; } while(getComputedStyle(cards[i]).display === 'none' && i !== currentIndex);
        currentIndex = i;
        updateLightbox();
      }

      // Event wiring
      closeBtn.addEventListener('click', closeLightbox);
      nextBtn.addEventListener('click', showNext);
      prevBtn.addEventListener('click', showPrev);

      // clicking outside image closes
      lb.addEventListener('click', (e)=>{ if(e.target === lb) closeLightbox(); });
      prevArea.addEventListener('click', showPrev);
      nextArea.addEventListener('click', showNext);

      // keyboard navigation
      document.addEventListener('keydown', (e)=>{
        if(lb.classList.contains('show')){
          if(e.key === 'Escape') closeLightbox();
          if(e.key === 'ArrowRight') showNext();
          if(e.key === 'ArrowLeft') showPrev();
        }
      });

      // Accessibility: trap focus inside lightbox when open
      let lastFocused = null;
      document.addEventListener('focusin', (e)=>{
        if(lb.classList.contains('show')){
          if(!lb.contains(e.target)){
            e.stopPropagation();
            lb.querySelector('.close-btn').focus();
          }
        }
      });

      // Initialize filter (show all)
      applyFilter('all');

      // Bonus: simple CSS filter toggles
      // We'll allow quick preset filters: grayscale / sepia / blur via keyboard shortcuts g/s/b
      document.addEventListener('keydown', (e)=>{
        if(e.key === 'g'){ toggleGlobalFilter('grayscale(1)'); }
        if(e.key === 's'){ toggleGlobalFilter('sepia(0.8)'); }
        if(e.key === 'b'){ toggleGlobalFilter('blur(2px)'); }
      });

      let activeFilter = '';
      function toggleGlobalFilter(filter){
        if(activeFilter === filter){ activeFilter = ''; } else { activeFilter = filter; }
        cards.forEach(c=>{ c.querySelector('img').style.filter = activeFilter; });
      }

      // Touch swipe for next/prev inside lightbox (basic)
      let startX = 0;
      lbImage.addEventListener('touchstart', (e)=>{ startX = e.touches[0].clientX; });
      lbImage.addEventListener('touchend', (e)=>{
        const dx = e.changedTouches[0].clientX - startX;
        if(Math.abs(dx) > 40){ dx < 0 ? showNext() : showPrev(); }
      });

      // Preload visible images for smoother transitions (optional)
      function preload(src){ const im=new Image(); im.src = src; }
      cards.forEach(c=>preload(c.querySelector('img').src));

    })();