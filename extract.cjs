const fs = require('fs');

async function run() {
    try {
        const pdfParse = (await import('pdf-parse')).default;
        console.log(typeof pdfParse);
        if (typeof pdfParse !== 'function') {
           console.log("pdfParse is not a function. It is:", Object.keys(pdfParse));
        }
        let db = fs.readFileSync('dist/PDF Branding/Dossier 2.pdf');
        pdfParse(db).then(data => {
            fs.writeFileSync('pdf_text.txt', data.text);
            console.log("Successfully extracted text.");
        }).catch(e => console.error("PDF-PARSE ERROR:", e));
    } catch(e) {
        console.error("FS ERROR:", e.message);
    }
}
run();
