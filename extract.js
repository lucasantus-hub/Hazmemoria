import fs from 'fs';
import pdfParse from 'pdf-parse';

try {
    let db = fs.readFileSync('dist/PDF Branding/Dossier 2.pdf');
    pdfParse(db).then(data => {
        fs.writeFileSync('pdf_text.txt', data.text);
        console.log("Successfully extracted text.");
    }).catch(e => console.error("PDF-PARSE ERROR:", e));
} catch(e) {
    console.error("FS ERROR:", e.message);
}
