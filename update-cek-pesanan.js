import fs from 'fs';

let html = fs.readFileSync('public/cek-pesanan/index.html', 'utf-8');

// Replace Step 1 UI
html = html.replace(/<div class="field-group">\s*<label class="field-label">Kode Booking<\/label>[\s\S]*?<\/div>/, '');

// Add new step 1.5 UI logic in render()
const newRenderLogic = `
      if (state.step === 1) {
        app.innerHTML = \`
          <div class="section-title">Cek Status Pesanan</div>
          <div class="section-sub">Masukkan rincian booking Anda di bawah ini</div>
          
          \${state.error ? \`<div class="alert alert-error"><i data-lucide="alert-circle" class="inline-icon"></i> \${state.error}</div>\` : ''}
          
          <div class="card">
            <div class="field-group">
              <label class="field-label">Nomor WhatsApp Pemesan</label>
              <input type="tel" inputmode="tel" class="field-input" id="in_phone" value="\${state.phone}" placeholder="08xx-xxxx-xxxx" />
            </div>
            <button class="btn-primary" style="margin-top:24px" onclick="searchBooking()">
              <i data-lucide="search" class="inline-icon"></i> Cari Pesanan
            </button>
          </div>
        \`;
      } else if (state.step === 1.5) {
        app.innerHTML = \`
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
            <button onclick="state.step=1;state.error='';render()" style="background:transparent;border:none;cursor:pointer;color:var(--gray-500);display:flex;align-items:center"><i data-lucide="arrow-left" class="inline-icon"></i></button>
            <div class="section-title" style="margin:0">Pilih Pesanan</div>
          </div>
          <div class="section-sub">Kami menemukan beberapa pesanan dengan nomor WhatsApp ini:</div>
          
          <div style="display:flex;flex-direction:column;gap:12px">
            \${state.groupedData.map(group => {
              const p1 = group.participants[0];
              const status = p1.participant_status || 'Isi formulir';
              let badgeClass = 'status-refund';
              if (status === 'Lunas') badgeClass = 'status-lunas';
              if (status === 'DP') badgeClass = 'status-dp';
              if (status === 'Batal' || status === 'Batal & Refunded') badgeClass = 'status-batal';
              
              const dt = new Date(p1.created_at).toLocaleDateString('id-ID', {day:'numeric', month:'short', year:'numeric'});
              return \`
                <div class="card" style="cursor:pointer;transition:0.2s" onmouseover="this.style.borderColor='var(--blue)'" onmouseout="this.style.borderColor='var(--gray-200)'" onclick="viewBooking('\${group.ref}')">
                  <div style="display:flex;justify-content:space-between;margin-bottom:8px">
                    <span style="font-weight:700;color:var(--blue)">\${group.ref}</span>
                    <span class="status-badge \${badgeClass}">\${status}</span>
                  </div>
                  <div style="font-size:13px;color:var(--gray-700)">\${p1.trip_name || 'Trip Nejtrip'}</div>
                  <div style="font-size:12px;color:var(--gray-500);margin-top:4px">Dipesan: \${dt} • \${group.participants.length} Orang</div>
                </div>
              \`;
            }).join('')}
          </div>
        \`;
      } else if (state.step === 2) {
`;

html = html.replace(/if \(state\.step === 1\) \{[\s\S]*?\} else if \(state\.step === 2\) \{/, newRenderLogic);

// Replace searchBooking
const newSearchBooking = `
    async function searchBooking() {
      const ph = document.getElementById('in_phone').value.trim();
      
      if (!ph) {
        state.error = 'Nomor WhatsApp wajib diisi.';
        render();
        return;
      }
      
      const cleaned = ph.replace(/[^0-9]/g, '');
      if (cleaned.length < 8) {
        state.error = 'Nomor WhatsApp terlalu pendek.';
        render();
        return;
      }
      
      loading.classList.add('show');
      state.error = '';
      
      try {
        const { data: refData, error: refError } = await sb
          .from('participants')
          .select('booking_ref, phone, trip_name, created_at')
          .ilike('phone', \`%\${cleaned.slice(-8)}%\`);
          
        if (refError) throw refError;
        
        const validRefs = [...new Set(refData.filter(p => p.phone.replace(/[^0-9]/g, '').endsWith(cleaned.slice(-8))).map(p => p.booking_ref).filter(Boolean))];
        
        if (validRefs.length === 0) {
          state.error = 'Pesanan tidak ditemukan.';
        } else {
          const { data: allData, error: allDataError } = await sb
            .from('participants')
            .select('*')
            .in('booking_ref', validRefs)
            .order('created_at', { ascending: false });
            
          if (allDataError) throw allDataError;
          
          const groupsMap = {};
          allData.forEach(p => {
            if (!groupsMap[p.booking_ref]) groupsMap[p.booking_ref] = [];
            groupsMap[p.booking_ref].push(p);
          });
          
          const groupedData = Object.keys(groupsMap).map(ref => ({
            ref,
            participants: groupsMap[ref]
          }));
          
          state.phone = ph;
          
          if (groupedData.length === 1) {
            state.bookingRef = groupedData[0].ref;
            state.data = groupedData[0].participants;
            state.step = 2;
          } else {
            state.groupedData = groupedData;
            state.step = 1.5;
          }
        }
      } catch (err) {
        console.error(err);
        state.error = 'Terjadi kesalahan sistem.';
      }
      
      loading.classList.remove('show');
      render();
    }

    function viewBooking(ref) {
      const group = state.groupedData.find(g => g.ref === ref);
      if (group) {
        state.bookingRef = ref;
        state.data = group.participants;
        state.step = 2;
        render();
      }
    }
`;

html = html.replace(/async function searchBooking\(\) \{[\s\S]*?function openRefundModal\(\) \{/, newSearchBooking + '\n    function openRefundModal() {\n');

fs.writeFileSync('public/cek-pesanan/index.html', html);
console.log('done');
