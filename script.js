// ==========================================
// 1. DATA PENYIMPANAN (LOCALSTORAGE)
// ==========================================
let inventory = JSON.parse(localStorage.getItem('elektro_data')) || [];
let isEditing = false; 
let deleteId = null;

// Mengambil Elemen HTML
const form = document.getElementById('inventory-form');
const searchInput = document.getElementById('search-input');
const deleteModal = document.getElementById('delete-modal');

renderTable(inventory);

// ==========================================
// 2. FUNGSI SIMPAN FORM (TAMBAH & UBAH)
// ==========================================
form.addEventListener('submit', function(e) {
    e.preventDefault();

    // Mengambil data dari inputan
    const itemData = {
        id: isEditing ? document.getElementById('item-id').value : Date.now().toString(),
        name: document.getElementById('item-name').value.trim(),
        category: document.getElementById('item-category').value,
        qty: parseInt(document.getElementById('item-qty').value),
        unit: document.getElementById('item-unit').value.trim() || 'pcs',
        location: document.getElementById('item-location').value.trim() || '-'
    };

    if (isEditing) {
        // MENGUBAH DATA YANG SUDAH ADA
        const index = inventory.findIndex(i => i.id == itemData.id);
        if (index !== -1) {
            inventory[index] = itemData;
            showToast('Komponen berhasil diperbarui!', 'success');
        }
    } else {
        // MENAMBAH DATA BARU
        inventory.unshift(itemData);
        showToast('Komponen baru ditambahkan!', 'success');
    }

    saveData();  
    resetForm(); 
});

// ==========================================
// 3. FUNGSI MENAMPILKAN TABEL
// ==========================================
function renderTable(dataToRender) {
    const tbody = document.getElementById('table-body');
    tbody.innerHTML = '';
    document.getElementById('total-items').textContent = inventory.length;

    if (dataToRender.length === 0) {
        document.getElementById('empty-state').classList.remove('hidden');
        document.getElementById('empty-state').classList.add('flex');
    } else {
        document.getElementById('empty-state').classList.add('hidden');
        document.getElementById('empty-state').classList.remove('flex');

        dataToRender.forEach(item => {
            const tr = document.createElement('tr');
            tr.className = 'hover:bg-slate-50 transition-colors group border-b border-slate-100';
            
            // Jika stok <= 5 warna merah
            const stockClass = item.qty <= 5 ? 'text-red-600 font-bold' : 'text-slate-700 font-bold';
            const unitText = item.unit || 'pcs';
            const locationText = item.location || '-';

            tr.innerHTML = `
                <td class="p-4 align-top">
                    <div class="font-medium text-slate-800">${item.name}</div>
                    <span class="inline-block mt-1 px-2 py-0.5 text-[11px] font-medium border rounded bg-slate-100 text-slate-600">${item.category}</span>
                </td>
                <td class="p-4 align-top hidden sm:table-cell">
                    <!-- Menampilkan Tempat Penyimpanan -->
                    <div class="text-sm text-slate-600 font-medium bg-indigo-50 text-indigo-700 inline-block px-2 py-1 rounded border border-indigo-100">
                        <i class="ph ph-archive-box mr-1"></i>${locationText}
                    </div>
                </td>
                <td class="p-4 align-top text-center">
                    <div class="flex items-center justify-center gap-2">
                        <button onclick="updateQty('${item.id}', -1)" class="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center" title="Kurangi 1"><i class="ph ph-minus"></i></button>
                        
                        <!-- Menampilkan Jumlah dan Satuan -->
                        <div class="w-16 text-center">
                            <span class="${stockClass} text-base">${item.qty}</span>
                            <span class="text-xs text-slate-500 block -mt-1">${unitText}</span>
                        </div>
                        
                        <button onclick="updateQty('${item.id}', 1)" class="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center" title="Tambah 1"><i class="ph ph-plus"></i></button>
                    </div>
                </td>
                <td class="p-4 align-top text-center">
                    <button onclick="editItem('${item.id}')" class="p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors mr-1" title="Edit">
                        <i class="ph ph-pencil-simple text-lg"></i>
                    </button>
                    <button onclick="confirmDelete('${item.id}')" class="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors" title="Hapus">
                        <i class="ph ph-trash text-lg"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }
}

// ==========================================
// 4. FUNGSI TAMBAH/KURANG STOK CEPAT
// ==========================================
window.updateQty = function(id, amount) {
    const index = inventory.findIndex(i => i.id == id);
    if (index !== -1) {
        const newQty = inventory[index].qty + amount;
        if (newQty >= 0) {
            inventory[index].qty = newQty;
            saveData();
        }
    }
};

// ==========================================
// 5. FUNGSI UBAH (EDIT) & HAPUS
// ==========================================
window.editItem = function(id) {
    const item = inventory.find(i => i.id == id);
    if (!item) return;

    isEditing = true;
    document.getElementById('item-id').value = item.id;
    document.getElementById('item-name').value = item.name;
    document.getElementById('item-category').value = item.category;
    document.getElementById('item-qty').value = item.qty;
    document.getElementById('item-unit').value = item.unit || 'pcs';
    document.getElementById('item-location').value = item.location || ''; 

    document.getElementById('form-title').innerHTML = '<i class="ph ph-pencil-simple text-amber-500"></i> Edit Komponen';
    const btnSubmit = document.getElementById('btn-submit');
    btnSubmit.innerHTML = '<i class="ph ph-check-circle"></i> Simpan Perubahan';
    btnSubmit.classList.remove('bg-primary', 'hover:bg-blue-700');
    btnSubmit.classList.add('bg-amber-500', 'hover:bg-amber-600');
    document.getElementById('btn-cancel').classList.remove('hidden');
};

window.confirmDelete = function(id) {
    const item = inventory.find(i => i.id == id);
    if(item) {
        deleteId = id;
        document.getElementById('delete-item-name').textContent = item.name;
        deleteModal.classList.remove('hidden');
        deleteModal.classList.add('flex');
    }
};

document.getElementById('btn-cancel-delete').addEventListener('click', () => {
    deleteModal.classList.add('hidden');
    deleteModal.classList.remove('flex');
    deleteId = null;
});

document.getElementById('btn-confirm-delete').addEventListener('click', () => {
    if (deleteId) {
        inventory = inventory.filter(i => i.id != deleteId);
        saveData();
        showToast('Komponen dihapus!', 'error');
        deleteModal.classList.add('hidden');
        deleteModal.classList.remove('flex');
    }
});

// ==========================================
// 6. FUNGSI PENCARIAN (SEARCH)
// ==========================================
searchInput.addEventListener('input', function(e) {
    const query = e.target.value.toLowerCase();
    const filtered = inventory.filter(i => 
        i.name.toLowerCase().includes(query) || 
        i.category.toLowerCase().includes(query) ||
        (i.location && i.location.toLowerCase().includes(query)) 
    );
    renderTable(filtered);
});

// ==========================================
// 7. FUNGSI BANTUAN (UTILITY)
// ==========================================
function saveData() {
    localStorage.setItem('elektro_data', JSON.stringify(inventory));
    
    const query = searchInput.value.toLowerCase();
    if(query) {
        renderTable(inventory.filter(i => i.name.toLowerCase().includes(query)));
    } else {
        renderTable(inventory);
    }
}

function resetForm() {
    form.reset();
    isEditing = false;
    document.getElementById('item-id').value = '';
    
    document.getElementById('form-title').innerHTML = '<i class="ph ph-plus-circle text-primary"></i> Tambah Komponen';
    const btnSubmit = document.getElementById('btn-submit');
    btnSubmit.innerHTML = '<i class="ph ph-floppy-disk"></i> Simpan';
    btnSubmit.classList.remove('bg-amber-500', 'hover:bg-amber-600');
    btnSubmit.classList.add('bg-primary', 'hover:bg-blue-700');
    document.getElementById('btn-cancel').classList.add('hidden');
}
document.getElementById('btn-cancel').addEventListener('click', resetForm);

function showToast(msg, type='success') {
    const toast = document.createElement('div');
    const colorClass = type === 'success' ? 'border-green-400 text-green-700' : 'border-red-400 text-red-700';
    const icon = type === 'success' ? 'ph-check-circle' : 'ph-trash';
    
    toast.className = `bg-white border-l-4 ${colorClass} p-4 rounded shadow-lg flex items-center gap-3 transition-opacity duration-300`;
    toast.innerHTML = `<i class="ph ${icon} text-2xl"></i> <span class="font-medium">${msg}</span>`;
    
    document.getElementById('toast-container').appendChild(toast);
    setTimeout(() => {
        toast.classList.add('opacity-0');
        setTimeout(() => toast.remove(), 300);
    }, 2500);
}