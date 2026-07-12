// Facturación - genera PDF simple con los datos del ticket y del receptor

function abrirModalFacturacion() {
    document.getElementById('facturacionModal').classList.add('show');
}

function cerrarModal(id) {
    const m = document.getElementById(id);
    if (m) m.classList.remove('show');
}

function initFacturacion() {
    const btn = document.getElementById('facturacionBtn');
    if (btn) btn.addEventListener('click', (e) => {
        e.preventDefault();
        abrirModalFacturacion();
    });

    const form = document.getElementById('facturacionForm');
    if (form) form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const ticketId = document.getElementById('ticketId').value.trim();
        const rfc = document.getElementById('rfc').value.trim();
        const razonSocial = document.getElementById('razonSocial').value.trim();
        const usoCfdi = document.getElementById('usoCfdi').value;
        const regimen = document.getElementById('regimen').value;
        const formaPago = document.getElementById('formaPago').value;
        const metodoPago = document.getElementById('metodoPago').value;
        const ticketDetalle = document.getElementById('ticketDetalle').value.trim();

        if (!ticketId || !rfc || !razonSocial) {
            alert('Completa los campos requeridos');
            return;
        }

        try {
            await generarPdfFactura({ ticketId, rfc, razonSocial, usoCfdi, regimen, formaPago, metodoPago, ticketDetalle });
            cerrarModal('facturacionModal');
        } catch (err) {
            console.error('Error generando PDF:', err);
            alert('Ocurrió un error generando la factura. Revisa la consola.');
        }
    });
}

async function generarPdfFactura(data) {
    // Cargar librería jsPDF dinámicamente si no existe
    if (typeof window.jspdf === 'undefined' && typeof window.jsPDF === 'undefined') {
        await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
    }

    // Obtener constructor jsPDF de los posibles namespaces
    let jsPDFConstructor = null;
    if (window.jspdf && window.jspdf.jsPDF) jsPDFConstructor = window.jspdf.jsPDF;
    else if (window.jsPDF) jsPDFConstructor = window.jsPDF;
    else if (window.jspdf) jsPDFConstructor = window.jspdf;
    if (!jsPDFConstructor) throw new Error('jsPDF no está disponible');
    const doc = new jsPDFConstructor({ unit: 'pt', format: 'a4' });

    const left = 40;
    let y = 40;

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('FACTURA - La Parrilla Mar y Tierra', left, y);

    y += 24;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Folio / Ticket: ${data.ticketId}`, left, y);
    y += 16;
    doc.text(`RFC: ${data.rfc}`, left, y);
    y += 14;
    doc.text(`Razón social: ${data.razonSocial}`, left, y);
    y += 14;
    doc.text(`Uso CFDI: ${data.usoCfdi}`, left, y);
    y += 14;
    doc.text(`Régimen fiscal: ${data.regimen}`, left, y);
    y += 14;
    doc.text(`Forma de pago: ${data.formaPago}`, left, y);
    y += 14;
    doc.text(`Método de pago: ${data.metodoPago}`, left, y);

    y += 22;
    doc.setFont('helvetica', 'bold');
    doc.text('Detalle del ticket:', left, y);
    y += 14;
    doc.setFont('helvetica', 'normal');

    const split = doc.splitTextToSize(data.ticketDetalle || '(sin detalle)', 520);
    doc.text(split, left, y);

    // Pie
    doc.setFontSize(9);
    doc.text('Factura generada por La Parrilla Mar y Tierra', left, 780);

    // Guardar PDF
    const fileName = `factura_${data.ticketId || 'NA'}_${data.rfc || 'NA'}.pdf`;
    doc.save(fileName);
}

function loadScript(src) {
    return new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = src;
        s.onload = () => resolve();
        s.onerror = () => reject(new Error('No se pudo cargar ' + src));
        document.head.appendChild(s);
    });
}

// Inicializar al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    initFacturacion();
});
