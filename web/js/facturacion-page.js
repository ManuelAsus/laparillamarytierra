// Página de facturación: genera PDF con layout profesional usando jsPDF + autoTable

function parseTicketLines(text) {
    // Espera líneas como: "Descripción | precio" o "Descripción x2 | 80.00"
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
    const items = [];
    lines.forEach(line => {
        const parts = line.split('|').map(p => p.trim());
        if (parts.length === 2) {
            const desc = parts[0];
            let price = parseFloat(parts[1].replace(/[^0-9.-]+/g, '')) || 0;
            // intentar extraer cantidad de la descripción (xN)
            const qtyMatch = desc.match(/x(\d+)/i);
            let qty = 1;
            if (qtyMatch) qty = parseInt(qtyMatch[1], 10);
            items.push({ desc, qty, price, total: qty * price });
        } else {
            items.push({ desc: line, qty: 1, price: 0, total: 0 });
        }
    });
    return items;
}

function updatePreview() {
    const preview = document.getElementById('invoicePreview');
    const ticketId = document.getElementById('ticketId').value.trim();
    const rfc = document.getElementById('rfc').value.trim();
    const razon = document.getElementById('razonSocial').value.trim();
    const direccion = document.getElementById('receptorDireccion').value.trim();
    const email = document.getElementById('receptorEmail').value.trim();
    const telefono = document.getElementById('receptorTelefono').value.trim();
    const uso = document.getElementById('usoCfdi').value;
    const regimen = document.getElementById('regimen').value;
    const formaPago = document.getElementById('formaPago').value;
    const metodoPago = document.getElementById('metodoPago').value;
    const detalle = document.getElementById('ticketDetalle').value.trim();

    const items = parseTicketLines(detalle);
    let html = `<p><strong>Folio:</strong> ${ticketId || '-'}</p>`;
    html += `<p><strong>RFC:</strong> ${rfc || '-'}</p>`;
    html += `<p><strong>Nombre:</strong> ${razon || '-'}</p>`;
    if (direccion) html += `<p><strong>Dirección:</strong> ${direccion}</p>`;
    if (email) html += `<p><strong>Email:</strong> ${email}</p>`;
    if (telefono) html += `<p><strong>Teléfono:</strong> ${telefono}</p>`;
    html += `<p><strong>Uso CFDI:</strong> ${uso || '-'}</p>`;
    html += `<p><strong>Régimen Fiscal:</strong> ${regimen || '-'}</p>`;
    html += `<p><strong>Forma de Pago:</strong> ${formaPago || '-'}</p>`;
    html += `<p><strong>Método de Pago:</strong> ${metodoPago || '-'}</p>`;
    html += '<hr />';
    html += '<table style="width:100%; border-collapse: collapse; font-size:0.95rem;">';
    html += '<thead><tr><th style="text-align:left; padding:0.35rem 0">Descripción</th><th style="text-align:right; padding:0.35rem 0">Cant</th><th style="text-align:right; padding:0.35rem 0">Precio</th><th style="text-align:right; padding:0.35rem 0">Total</th></tr></thead>';
    html += '<tbody>';
    let subtotal = 0;
    items.forEach(it => {
        html += `<tr><td style="padding:0.35rem 0">${it.desc}</td><td style="text-align:right; padding:0.35rem 0">${it.qty}</td><td style="text-align:right; padding:0.35rem 0">${it.price.toFixed(2)}</td><td style="text-align:right; padding:0.35rem 0">${it.total.toFixed(2)}</td></tr>`;
        subtotal += it.total;
    });
    html += '</tbody></table>';
    html += `<hr /><p style="text-align:right; font-weight:700; margin-top:0.5rem">Subtotal: $${subtotal.toFixed(2)}</strong></p>`;
    preview.innerHTML = html;
}

async function generarPdfProfesional(data) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const left = 40;
    let y = 40;

    // Logo
    try {
        const img = await loadImageAsDataUrl('../LOGO/logo.jpg');
        doc.addImage(img, 'JPEG', left, y, 80, 80);
    } catch (e) {
        console.warn('No se pudo cargar logo:', e);
    }

    doc.setFillColor(10, 24, 63);
    doc.rect(0, 0, 595, 85, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('FACTURA', left + 10, 50);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('La Parrilla Mar y Tierra', left + 10, 66);
    doc.text('RFC: XAXX010101000', left + 10, 80);

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.text(`Folio: ${data.ticketId}`, 420, 50);
    doc.text(`Fecha: ${new Date().toLocaleString()}`, 420, 66);
    doc.text(`Forma de pago: ${data.formaPago}`, 420, 82);
    doc.text(`Método: ${data.metodoPago}`, 420, 98);

    y += 120;

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Datos del receptor', left, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Nombre: ${data.razonSocial}`, left, y + 16);
    doc.text(`RFC: ${data.rfc}`, left, y + 32);
    if (data.receptorDireccion) doc.text(`Dirección: ${data.receptorDireccion}`, left, y + 48);
    if (data.receptorEmail) doc.text(`Email: ${data.receptorEmail}`, left, y + 64);
    if (data.receptorTelefono) doc.text(`Teléfono: ${data.receptorTelefono}`, left, y + 80);
    doc.text(`Uso CFDI: ${data.usoCfdi}`, left, y + 96);
    doc.text(`Régimen fiscal: ${data.regimen}`, left, y + 112);

    y += 140;

    // Tabla de items
    const items = parseTicketLines(data.ticketDetalle || '');
    const tableBody = items.map(it => [it.desc, String(it.qty), it.price.toFixed(2), it.total.toFixed(2)]);

    doc.autoTable({
        head: [['Descripción', 'Cant', 'Precio', 'Total']],
        body: tableBody,
        startY: y,
        margin: { left },
        styles: { font: 'helvetica', fontSize: 10 },
        headStyles: { fillColor: [38, 68, 164] }
    });

    let finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 10 : y + (items.length * 20) + 10;
    const subtotal = items.reduce((s, it) => s + it.total, 0);
    doc.setFontSize(11);
    doc.text(`Subtotal: $${subtotal.toFixed(2)}`, 450, finalY + 20, { align: 'right' });
    doc.text(`Total: $${subtotal.toFixed(2)}`, 450, finalY + 36, { align: 'right' });

    const fileName = `factura_${data.ticketId || 'NA'}_${data.rfc || 'NA'}.pdf`;
    doc.save(fileName);
}

function loadImageAsDataUrl(url) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.onload = function() {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);
            resolve(canvas.toDataURL('image/jpeg'));
        };
        img.onerror = function(e) { reject(e); };
        img.src = url;
        // fallback timeout
        setTimeout(() => reject(new Error('Timeout cargando imagen')), 5000);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('facturaForm');
    const fields = ['ticketId','rfc','razonSocial','receptorDireccion','receptorEmail','receptorTelefono','usoCfdi','regimen','formaPago','metodoPago','ticketDetalle'];
    fields.forEach(f => {
        const el = document.getElementById(f);
        if (el) el.addEventListener('input', updatePreview);
    });

    updatePreview();

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {};
        fields.forEach(f => data[f] = document.getElementById(f).value.trim());
        try {
            await generarPdfProfesional(data);
            alert('Factura generada y descargada.');
        } catch (err) {
            console.error(err);
            alert('Error generando factura: ' + err.message);
        }
    });

    // Si se pasa ticketId por query string, completar
    const params = new URLSearchParams(window.location.search);
    if (params.get('ticket')) {
        const t = params.get('ticket');
        document.getElementById('ticketId').value = t;
        updatePreview();
    }
});
