import { useState, useRef } from 'react';
import Papa from 'papaparse';
import supabase from '../../services/supabase';

// ─────────────────────────────────────────────
// 🔧 COLUMN MAP — Edit this to match your CSV!
// Key   = your CSV column header (exactly as in the file)
// Value = your Supabase column name
// ─────────────────────────────────────────────
const COL_MAP = {
    'product_name': 'name',
    'category': 'category',
    'discounted_price': 'price',
    'actual_price': 'original_price',
    'rating': 'rating',
    'rating_count': 'reviews',
    'about_product': 'description',
    'img_link': 'image_url',   // we handle this separately
};

// Cleans a price string like "₹1,299" → 1299
const cleanPrice = (val) => {
    if (!val) return null;
    const num = parseFloat(String(val).replace(/[^0-9.]/g, ''));
    return isNaN(num) ? null : num;
};

// Cleans rating like "4.1 out of 5" → 4.1
const cleanRating = (val) => {
    if (!val) return 4.0;
    const num = parseFloat(String(val));
    return isNaN(num) ? 4.0 : Math.min(num, 5.0);
};

// Cleans review count like "1,234" → 1234
const cleanInt = (val) => {
    if (!val) return 0;
    const num = parseInt(String(val).replace(/[^0-9]/g, ''));
    return isNaN(num) ? 0 : num;
};

const CsvUploader = ({ onDone }) => {
    const [dragging, setDragging] = useState(false);
    const [preview, setPreview] = useState([]);   // first 5 rows to preview
    const [allRows, setAllRows] = useState([]);   // all parsed rows
    const [columns, setColumns] = useState([]);   // CSV column headers
    const [colMap, setColMap] = useState({ ...COL_MAP }); // editable mapping
    const [status, setStatus] = useState('');
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState({ done: 0, total: 0, errors: 0 });
    const inputRef = useRef();

    // Parse the CSV file using PapaParse
    const parseFile = (file) => {
        if (!file || !file.name.endsWith('.csv')) {
            setStatus('❌ Please upload a .csv file');
            return;
        }
        setStatus('Parsing CSV...');
        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (result) => {
                setAllRows(result.data);
                setPreview(result.data.slice(0, 5));
                setColumns(result.meta.fields || []);
                setStatus(`✅ Found ${result.data.length} rows. Review the preview below then click Upload.`);
            },
            error: (err) => setStatus('❌ Error parsing CSV: ' + err.message),
        });
    };

    // Drag & Drop handlers
    const onDrop = (e) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files[0];
        parseFile(file);
    };

    // Map one CSV row → Supabase product object
    const mapRow = (row) => {
        return {
            name: row[findCol('name')]?.trim()?.slice(0, 200) || 'Unnamed Product',
            category: (row[findCol('category')] || '').replace(/[\[\]"']/g, '').split('>>')[0].trim() || 'General',
            price: cleanPrice(row[findCol('price')]),
            original_price: cleanPrice(row[findCol('original_price')]),
            rating: cleanRating(row[findCol('rating')]),
            reviews: cleanInt(row[findCol('reviews')]),
            description: row[findCol('description')]?.trim()?.slice(0, 500) || null,
            stock: 50,  // default stock
            badge: null,
        };
    };

    // Find which CSV column maps to a DB field
    const findCol = (dbField) => {
        return Object.keys(colMap).find(k => colMap[k] === dbField) || '';
    };

    // Upload all rows to Supabase in batches of 50
    const handleUpload = async () => {
        if (!allRows.length) return;
        setUploading(true);
        setProgress({ done: 0, total: allRows.length, errors: 0 });

        const BATCH = 50;
        let done = 0, errors = 0;
        const imageRows = []; // rows that have image_link

        for (let i = 0; i < allRows.length; i += BATCH) {
            const batch = allRows.slice(i, i + BATCH);
            const mapped = batch.map(mapRow).filter(p => p.name && p.price);

            // Insert products batch
            const { data: inserted, error } = await supabase
                .from('products')
                .insert(mapped)
                .select('id');

            if (error) {
                errors += batch.length;
            } else {
                done += inserted.length;

                // Save image URLs if CSV has them
                const imgColKey = Object.keys(colMap).find(k => colMap[k] === 'image_url');
                if (imgColKey) {
                    const imgInserts = inserted.map((p, idx) => {
                        let imgStr = batch[idx]?.[imgColKey];
                        if (!imgStr) return null;

                        // Clean up Kaggle/Flipkart weird image array formats
                        let cleanUrl = imgStr;
                        if (cleanUrl.includes('[')) {
                            try {
                                // Try to parse ["url1", "url2"]
                                const parsed = JSON.parse(cleanUrl.replace(/'/g, '"'));
                                if (Array.isArray(parsed) && parsed.length > 0) {
                                    cleanUrl = parsed[0];
                                }
                            } catch (e) {
                                // If parsing fails, just strip out brackets and quotes and take the first one
                                cleanUrl = cleanUrl.replace(/[\[\]"']/g, '').split(',')[0].trim();
                            }
                        } else if (cleanUrl.includes('|')) {
                            // Some datasets use | to separate URLs
                            cleanUrl = cleanUrl.split('|')[0].trim();
                        }

                        return { product_id: p.id, image_url: cleanUrl, is_primary: true };
                    }).filter(Boolean);

                    if (imgInserts.length) {
                        await supabase.from('product_images').insert(imgInserts);
                    }
                }
            }

            setProgress({ done, total: allRows.length, errors });
        }

        setUploading(false);
        setStatus(`🎉 Done! ${done} products uploaded. ${errors} failed.`);
        if (onDone) onDone();
    };

    return (
        <div style={{ padding: '24px' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text)', marginBottom: '6px' }}>
                📂 Bulk CSV Import
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
                Upload a CSV from Kaggle / Amazon / Flipkart datasets. Maps columns automatically.
            </p>

            {/* ── DROP ZONE ── */}
            <div
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                onClick={() => inputRef.current.click()}
                style={{
                    border: `2px dashed ${dragging ? 'var(--accent)' : 'var(--border-dark)'}`,
                    borderRadius: 'var(--radius-md)',
                    background: dragging ? 'var(--accent-muted)' : 'var(--surface-2)',
                    padding: '40px 20px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    marginBottom: '20px',
                }}
            >
                <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>📄</div>
                <p style={{ fontWeight: 700, color: 'var(--text)', marginBottom: '6px' }}>
                    Drag & drop your CSV file here
                </p>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    or click to browse
                </p>
                <input
                    ref={inputRef}
                    type="file"
                    accept=".csv"
                    style={{ display: 'none' }}
                    onChange={(e) => parseFile(e.target.files[0])}
                />
            </div>

            {/* ── STATUS ── */}
            {status && (
                <p style={{
                    fontSize: '0.85rem', fontWeight: 600,
                    color: status.startsWith('❌') ? 'var(--error)' : 'var(--accent)',
                    marginBottom: '16px'
                }}>
                    {status}
                </p>
            )}

            {/* ── COLUMN MAPPING ── */}
            {columns.length > 0 && (
                <div style={{ marginBottom: '20px' }}>
                    <p style={{
                        fontSize: '0.8rem', fontWeight: 700,
                        color: 'var(--text)', marginBottom: '10px'
                    }}>
                        Column Mapping (CSV column → Zentura field)
                    </p>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr auto 1fr',
                        gap: '8px', alignItems: 'center',
                        fontSize: '0.8rem'
                    }}>
                        {Object.entries(colMap).map(([csvCol, dbCol]) => (
                            <>
                                <select
                                    key={`csv-${csvCol}`}
                                    value={csvCol}
                                    onChange={(e) => {
                                        const newMap = { ...colMap };
                                        delete newMap[csvCol];
                                        newMap[e.target.value] = dbCol;
                                        setColMap(newMap);
                                    }}
                                    style={selectStyle}
                                >
                                    {columns.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                                <span style={{ color: 'var(--text-muted)', textAlign: 'center' }}>→</span>
                                <span style={{
                                    padding: '6px 10px',
                                    background: 'var(--accent-muted)',
                                    borderRadius: 'var(--radius-sm)',
                                    color: 'var(--accent)',
                                    fontWeight: 600
                                }}>
                                    {dbCol}
                                </span>
                            </>
                        ))}
                    </div>
                </div>
            )}

            {/* ── PREVIEW TABLE ── */}
            {preview.length > 0 && (
                <div style={{ marginBottom: '20px', overflowX: 'auto' }}>
                    <p style={{
                        fontSize: '0.8rem', fontWeight: 700,
                        color: 'var(--text)', marginBottom: '10px'
                    }}>
                        Preview (first 5 rows)
                    </p>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.75rem' }}>
                        <thead>
                            <tr>
                                {columns.slice(0, 6).map(c => (
                                    <th key={c} style={thStyle}>{c}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {preview.map((row, i) => (
                                <tr key={i}>
                                    {columns.slice(0, 6).map(c => (
                                        <td key={c} style={tdStyle}>
                                            {String(row[c] || '').slice(0, 40)}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* ── PROGRESS BAR ── */}
            {uploading && (
                <div style={{ marginBottom: '16px' }}>
                    <p style={{ fontSize: '0.82rem', color: 'var(--accent)', marginBottom: '8px', fontWeight: 600 }}>
                        Uploading {progress.done} / {progress.total} products...
                    </p>
                    <div style={{
                        height: '8px', background: 'var(--surface-2)',
                        borderRadius: '50px', overflow: 'hidden'
                    }}>
                        <div style={{
                            height: '100%',
                            width: `${(progress.done / progress.total) * 100}%`,
                            background: 'var(--accent)',
                            borderRadius: '50px',
                            transition: 'width 0.3s ease'
                        }} />
                    </div>
                </div>
            )}

            {/* ── UPLOAD BUTTON ── */}
            {allRows.length > 0 && !uploading && (
                <button
                    onClick={handleUpload}
                    style={{
                        padding: '12px 32px',
                        background: 'var(--accent)',
                        color: '#fff', border: 'none',
                        borderRadius: 'var(--radius-sm)',
                        fontWeight: 700, fontSize: '0.9rem',
                        cursor: 'pointer', fontFamily: 'var(--font-body)',
                    }}
                >
                    Upload {allRows.length} Products to Zentura
                </button>
            )}
        </div>
    );
};

// Tiny style helpers
const selectStyle = {
    padding: '6px 8px',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.78rem',
    background: 'var(--surface)',
    color: 'var(--text)',
    fontFamily: 'var(--font-body)',
};

const thStyle = {
    background: 'var(--surface-2)',
    padding: '8px 10px',
    textAlign: 'left',
    color: 'var(--text-secondary)',
    fontWeight: 700,
    borderBottom: '1px solid var(--border)',
    whiteSpace: 'nowrap',
};

const tdStyle = {
    padding: '7px 10px',
    borderBottom: '1px solid var(--border)',
    color: 'var(--text)',
    maxWidth: '150px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
};

export default CsvUploader;