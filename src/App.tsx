import { useState, useEffect, useRef } from "react";

// ============================================================
// SUPABASE CONFIG — replace with your project credentials
// ============================================================
const SUPABASE_URL = "https://lxbymvkpyakxexpcmefn.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx4YnltdmtweWFreGV4cGNtZWZuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEzNTc1MzcsImV4cCI6MjA4NjkzMzUzN30.HBACW7qB7kzo1VebdMsHciDdorGCX_b68mfUBtnLUL0";

const supabase = {
  async query(path, options = {}) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        "Content-Type": "application/json",
        Prefer: options.prefer || "return=representation",
        ...options.headers,
      },
      ...options,
    });
    if (!res.ok) throw new Error(await res.text());
    return res.status === 204 ? null : res.json();
  },
  storage: {
    async upload(bucket, path, file) {
      const res = await fetch(
        `${SUPABASE_URL}/storage/v1/object/${bucket}/${path}`,
        {
          method: "POST",
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          },
          body: file,
        }
      );
      if (!res.ok) throw new Error(await res.text());
      return `${SUPABASE_URL}/storage/v1/object/public/${bucket}/${path}`;
    },
  },
};

// ============================================================
// CONSTANTS
// ============================================================
const SIZES = ["Preemie","NB","0-3M","3-6M","6-12M","12-18M","18-24M","2T","3T","4T","5T","6","7","8","10","12","14","16"];
const GENDERS = ["Boys", "Girls", "Unisex"];
const CONDITIONS = ["Like New", "Good", "Fair"];
const CATEGORIES = ["Tops","Bottoms","Dresses","Outerwear","Shoes","Sets","Onesies","Swimwear","Accessories"];

function getDistance(lat1, lon1, lat2, lon2) {
  const R = 3958.8;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const DEMO_LISTINGS = [
  { id: 1, title: "Gap Denim Jacket", price: 12, size: "4T", gender: "Unisex", category: "Outerwear", condition: "Like New", description: "Barely worn classic denim jacket, perfect for spring.", seller_name: "Sarah M.", lat: 37.774, lng: -122.419, image_url: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=400&q=80", created_at: new Date().toISOString() },
  { id: 2, title: "Floral Summer Dress", price: 8, size: "2T", gender: "Girls", category: "Dresses", condition: "Good", description: "Sweet floral print, worn twice.", seller_name: "Jessica T.", lat: 37.785, lng: -122.409, image_url: "https://images.unsplash.com/photo-1503944168849-8bf86875bbd8?w=400&q=80", created_at: new Date().toISOString() },
  { id: 3, title: "Nike Sneakers Size 8", price: 15, size: "8", gender: "Boys", category: "Shoes", condition: "Good", description: "Great condition, only 3 months old.", seller_name: "Mike R.", lat: 37.768, lng: -122.431, image_url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80", created_at: new Date().toISOString() },
  { id: 4, title: "Rainbow Onesie Set (3pk)", price: 10, size: "6-12M", gender: "Unisex", category: "Onesies", condition: "Like New", description: "Adorable rainbow onesie set, washed but never really worn.", seller_name: "Amy L.", lat: 37.762, lng: -122.445, image_url: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400&q=80", created_at: new Date().toISOString() },
  { id: 5, title: "H&M Jogger Set", price: 9, size: "3T", gender: "Boys", category: "Sets", condition: "Good", description: "Cozy jogger set, perfect for playdates.", seller_name: "Carlos D.", lat: 37.791, lng: -122.402, image_url: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=400&q=80", created_at: new Date().toISOString() },
  { id: 6, title: "Old Navy Puffer Vest", price: 14, size: "5T", gender: "Girls", category: "Outerwear", condition: "Like New", description: "Warm puffer vest in pink, just like new.", seller_name: "Dana K.", lat: 37.779, lng: -122.422, image_url: "https://images.unsplash.com/photo-1467043237213-65f2da53396f?w=400&q=80", created_at: new Date().toISOString() },
];

// ============================================================
// STYLES
// ============================================================
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Fraunces:ital,wght@0,400;0,700;1,400&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --mint: #d4f5e2;
    --mint-dark: #a8e6c3;
    --sage: #5a9e7a;
    --sage-dark: #3d7a5a;
    --coral: #ff7b5a;
    --coral-light: #ffe8e2;
    --sunshine: #ffd166;
    --sky: #c8eeff;
    --lavender: #e8d5ff;
    --cream: #fffbf5;
    --warm-white: #f6f8f6;
    --text-dark: #1a2e1a;
    --text-mid: #4a6a4a;
    --text-light: #8aaa8a;
    --shadow-sm: 0 2px 8px rgba(26,46,26,0.07);
    --shadow-md: 0 4px 20px rgba(26,46,26,0.12);
    --shadow-lg: 0 8px 40px rgba(26,46,26,0.16);
    --radius: 14px;
    --radius-sm: 10px;
    --bnav-h: 68px;
  }

  body { font-family: 'Nunito', sans-serif; background: var(--warm-white); color: var(--text-dark); }
  .app { min-height: 100vh; display: flex; flex-direction: column; padding-bottom: var(--bnav-h); }

  /* TOP NAV */
  .topnav {
    background: white; border-bottom: 1.5px solid var(--mint-dark);
    padding: 0 20px; display: flex; align-items: center; justify-content: space-between;
    height: 56px; position: sticky; top: 0; z-index: 100; box-shadow: var(--shadow-sm);
  }
  .logo {
    font-family: 'Fraunces', serif; font-size: 21px; font-weight: 700;
    color: var(--sage-dark); cursor: pointer; display: flex; align-items: center; gap: 7px;
  }
  .logo-dot { width: 8px; height: 8px; background: var(--coral); border-radius: 50%; }
  .sell-btn {
    background: var(--coral); color: white; border: none; border-radius: 30px;
    padding: 8px 18px; font-family: 'Nunito', sans-serif; font-weight: 800; font-size: 13px;
    cursor: pointer; transition: all 0.2s;
  }
  .sell-btn:hover { background: #e8663f; transform: translateY(-1px); box-shadow: var(--shadow-md); }

  /* SLOGAN STRIP */
  .slogan {
    background: linear-gradient(90deg, var(--mint) 0%, var(--sky) 100%);
    padding: 8px 20px; text-align: center;
    font-family: 'Fraunces', serif; font-size: 14px; font-style: italic;
    color: var(--sage-dark); font-weight: 700; letter-spacing: 0.2px;
  }

  /* SEARCH STRIP */
  .search-strip {
    background: white; padding: 10px 14px 9px;
    border-bottom: 1.5px solid var(--mint); display: flex; gap: 8px; align-items: center;
  }
  .search-wrap { position: relative; flex: 1; }
  .search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); font-size: 13px; color: var(--text-light); }
  .search-input {
    width: 100%; padding: 9px 12px 9px 34px;
    border: 1.5px solid var(--mint-dark); border-radius: 30px;
    font-family: 'Nunito', sans-serif; font-size: 14px; font-weight: 600;
    outline: none; background: var(--warm-white); color: var(--text-dark); transition: border-color 0.2s;
  }
  .search-input:focus { border-color: var(--sage); }
  .loc-btn {
    width: 38px; height: 38px; border-radius: 50%;
    border: 1.5px solid var(--mint-dark); background: var(--warm-white);
    cursor: pointer; font-size: 15px;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0; transition: all 0.2s;
  }
  .loc-btn:hover, .loc-btn.active { border-color: var(--sage); background: var(--mint); }

  /* FILTER STRIP */
  .filter-strip {
    background: white; padding: 7px 14px 9px;
    border-bottom: 1.5px solid var(--mint);
    display: flex; gap: 6px; align-items: center;
    overflow-x: auto; scrollbar-width: none;
  }
  .filter-strip::-webkit-scrollbar { display: none; }
  .fchip {
    padding: 5px 13px; border-radius: 30px;
    border: 1.5px solid var(--mint-dark); background: var(--warm-white);
    font-family: 'Nunito', sans-serif; font-weight: 700; font-size: 12px;
    cursor: pointer; white-space: nowrap; color: var(--text-mid); flex-shrink: 0; transition: all 0.18s;
  }
  .fchip:hover { border-color: var(--sage); background: var(--mint); }
  .fchip.active { background: var(--sage); border-color: var(--sage); color: white; }
  .fdivider { width: 1px; height: 20px; background: var(--mint-dark); flex-shrink: 0; }
  .fselect {
    padding: 5px 22px 5px 11px; border-radius: 30px;
    border: 1.5px solid var(--mint-dark);
    background: var(--warm-white) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='5'%3E%3Cpath d='M0 0l4 5 4-5z' fill='%238aaa8a'/%3E%3C/svg%3E") no-repeat right 9px center;
    appearance: none; font-family: 'Nunito', sans-serif; font-weight: 700; font-size: 12px;
    color: var(--text-mid); cursor: pointer; outline: none; flex-shrink: 0;
  }
  .fselect.on { border-color: var(--sage); background-color: var(--mint); color: var(--sage-dark); }
  .fclear {
    padding: 5px 11px; border-radius: 30px; border: none;
    background: var(--coral-light); color: var(--coral);
    font-family: 'Nunito', sans-serif; font-weight: 800; font-size: 12px;
    cursor: pointer; flex-shrink: 0; transition: all 0.18s;
  }
  .fclear:hover { background: var(--coral); color: white; }

  /* MAIN */
  .main { flex: 1; padding: 14px; }
  .results-bar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
  .results-count { font-size: 12px; font-weight: 700; color: var(--text-light); }
  .sort-pill {
    padding: 5px 22px 5px 11px; border-radius: 30px;
    border: 1.5px solid var(--mint-dark);
    background: white url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='5'%3E%3Cpath d='M0 0l4 5 4-5z' fill='%238aaa8a'/%3E%3C/svg%3E") no-repeat right 9px center;
    appearance: none; font-family: 'Nunito', sans-serif; font-weight: 700; font-size: 12px; color: var(--text-mid); cursor: pointer; outline: none;
  }

  /* GRID */
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(155px, 1fr)); gap: 11px; }

  /* CARD */
  .card-wrap { position: relative; }
  .card {
    background: white; border-radius: var(--radius); overflow: hidden;
    box-shadow: var(--shadow-sm); cursor: pointer; transition: all 0.22s;
    border: 1.5px solid transparent;
  }
  .card:hover { transform: translateY(-3px); box-shadow: var(--shadow-md); border-color: var(--mint-dark); }
  .card-img { width: 100%; aspect-ratio: 1/1; object-fit: cover; display: block; background: var(--mint); }
  .card-ph { width: 100%; aspect-ratio: 1/1; background: linear-gradient(135deg,var(--mint),var(--lavender)); display: flex; align-items: center; justify-content: center; font-size: 38px; }
  .card-body { padding: 9px 10px 11px; }
  .card-price { font-family: 'Fraunces', serif; font-size: 17px; font-weight: 700; color: var(--sage-dark); margin-bottom: 2px; }
  .card-title { font-size: 12px; font-weight: 700; color: var(--text-dark); margin-bottom: 6px; line-height: 1.3; }
  .card-tags { display: flex; gap: 3px; flex-wrap: wrap; margin-bottom: 7px; }
  .tag { padding: 2px 7px; border-radius: 20px; font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.2px; }
  .tag-size { background: var(--sunshine); color: #4a3800; }
  .tag-boys { background: var(--sky); color: #1a4a7a; }
  .tag-girls { background: var(--lavender); color: #5a1a8a; }
  .tag-unisex { background: var(--mint); color: var(--sage-dark); }
  .tag-like-new { background: #d4f5d4; color: #1a5a1a; }
  .tag-good { background: #ffefd4; color: #7a4a00; }
  .tag-fair { background: #ffd4d4; color: #7a1a1a; }
  .card-meta { display: flex; justify-content: space-between; align-items: center; }
  .card-seller { font-size: 10px; color: var(--text-light); font-weight: 600; }
  .card-dist { font-size: 10px; color: var(--sage); font-weight: 800; }
  .like-btn {
    position: absolute; top: 7px; right: 7px;
    background: rgba(255,255,255,0.88); border: none; border-radius: 50%;
    width: 28px; height: 28px; display: flex; align-items: center; justify-content: center;
    font-size: 13px; cursor: pointer; box-shadow: var(--shadow-sm); transition: all 0.18s;
  }
  .like-btn:hover { transform: scale(1.15); }

  /* EMPTY */
  .empty { text-align: center; padding: 60px 24px; }
  .empty-icon { font-size: 56px; margin-bottom: 12px; }
  .empty-title { font-family: 'Fraunces', serif; font-size: 19px; font-weight: 700; color: var(--text-dark); margin-bottom: 5px; }
  .empty-sub { font-size: 13px; color: var(--text-light); font-weight: 600; }

  /* BOTTOM NAV */
  .bnav {
    position: fixed; bottom: 0; left: 0; right: 0; height: var(--bnav-h);
    background: white; border-top: 1.5px solid var(--mint-dark);
    display: flex; align-items: stretch; z-index: 100;
    box-shadow: 0 -3px 16px rgba(26,46,26,0.08);
  }
  .bnav-tab {
    flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
    gap: 3px; border: none; background: transparent; cursor: pointer; padding-bottom: 6px;
    color: var(--text-light); font-family: 'Nunito', sans-serif; font-size: 10px; font-weight: 700;
    transition: color 0.18s; position: relative;
  }
  .bnav-tab:hover { color: var(--sage); }
  .bnav-tab.active { color: var(--sage-dark); }
  .bnav-tab.active::after {
    content: ''; position: absolute; top: 0; left: 22%; right: 22%;
    height: 2.5px; background: var(--sage); border-radius: 0 0 3px 3px;
  }
  .bnav-icon { font-size: 20px; line-height: 1; }
  .bnav-sell {
    flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
    border: none; background: transparent; cursor: pointer; padding-bottom: 4px;
  }
  .bnav-sell-circle {
    width: 46px; height: 46px; background: var(--coral); border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 22px; box-shadow: 0 4px 14px rgba(255,123,90,0.38);
    transition: all 0.2s; margin-top: -14px; margin-bottom: 2px; color: white; font-weight: 900;
  }
  .bnav-sell:hover .bnav-sell-circle { background: #e8663f; transform: scale(1.08); }
  .bnav-sell-label { font-family: 'Nunito', sans-serif; font-size: 10px; font-weight: 700; color: var(--coral); }

  /* SHEET / OVERLAY */
  .overlay {
    position: fixed; inset: 0; background: rgba(0,0,0,0.36);
    display: flex; align-items: flex-end; z-index: 200;
    backdrop-filter: blur(3px); animation: fadeIn 0.2s ease;
  }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  .sheet {
    background: white; border-radius: 20px 20px 0 0; width: 100%;
    max-height: 92vh; overflow-y: auto; box-shadow: var(--shadow-lg);
    animation: slideUp 0.28s cubic-bezier(0.34,1.1,0.64,1);
    padding-bottom: calc(var(--bnav-h) + 8px);
  }
  @keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
  .sheet-handle { width: 38px; height: 4px; background: var(--mint-dark); border-radius: 2px; margin: 11px auto 0; }
  .sheet-header { padding: 14px 18px 0; display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
  .sheet-title { font-family: 'Fraunces', serif; font-size: 19px; font-weight: 700; color: var(--text-dark); }
  .sheet-close { width: 30px; height: 30px; border-radius: 50%; background: var(--warm-white); border: none; cursor: pointer; font-size: 16px; display: flex; align-items: center; justify-content: center; }
  .sheet-body { padding: 0 18px 18px; }

  /* FORM */
  .fgrid { display: grid; grid-template-columns: 1fr 1fr; gap: 11px; }
  .fg { display: flex; flex-direction: column; gap: 4px; }
  .fg.full { grid-column: 1/-1; }
  .fl { font-size: 10px; font-weight: 800; color: var(--text-mid); text-transform: uppercase; letter-spacing: 0.5px; }
  .fi, .fs, .fta {
    padding: 9px 12px; border: 1.5px solid var(--mint-dark); border-radius: var(--radius-sm);
    font-family: 'Nunito', sans-serif; font-size: 13px; font-weight: 600;
    outline: none; background: var(--warm-white); color: var(--text-dark); width: 100%; transition: border-color 0.2s;
  }
  .fi:focus, .fs:focus, .fta:focus { border-color: var(--sage); }
  .fta { resize: vertical; min-height: 68px; }
  .fs { appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='5'%3E%3Cpath d='M0 0l4 5 4-5z' fill='%238aaa8a'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 9px center; background-color: var(--warm-white); padding-right: 26px; }
  .img-zone {
    border: 2px dashed var(--mint-dark); border-radius: var(--radius);
    padding: 22px; text-align: center; cursor: pointer; transition: all 0.2s;
    background: var(--warm-white); margin-bottom: 13px;
  }
  .img-zone:hover { border-color: var(--sage); background: var(--mint); }
  .img-zone.filled { border-style: solid; border-color: var(--sage); padding: 0; overflow: hidden; }
  .img-preview { width: 100%; max-height: 170px; object-fit: cover; border-radius: var(--radius); display: block; }
  .notice { background: var(--sunshine); border-radius: var(--radius-sm); padding: 9px 13px; font-size: 11px; font-weight: 600; color: var(--text-dark); margin-bottom: 13px; }
  .submit-btn {
    width: 100%; padding: 12px; background: var(--sage); color: white; border: none; border-radius: 30px;
    font-family: 'Nunito', sans-serif; font-weight: 800; font-size: 14px; cursor: pointer; margin-top: 14px; transition: all 0.2s;
    display: flex; align-items: center; justify-content: center; gap: 6px;
  }
  .submit-btn:hover:not(:disabled) { background: var(--sage-dark); }
  .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }
  .loc-row-btn {
    width: 100%; padding: 9px 12px; border: 1.5px solid var(--mint-dark); border-radius: var(--radius-sm);
    background: var(--warm-white); cursor: pointer; font-family: 'Nunito', sans-serif;
    font-weight: 700; font-size: 13px; color: var(--text-mid);
    display: flex; align-items: center; justify-content: center; gap: 5px; transition: all 0.2s;
  }
  .loc-row-btn:hover { border-color: var(--sage); background: var(--mint); }
  .loc-row-btn.active { border-color: var(--sage); background: var(--mint); color: var(--sage-dark); }

  /* DETAIL SHEET */
  .detail-img { width: 100%; aspect-ratio: 4/3; object-fit: cover; background: var(--mint); display: block; }
  .detail-body { padding: 18px; }
  .detail-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 9px; }
  .detail-title { font-size: 19px; font-weight: 800; color: var(--text-dark); flex: 1; padding-right: 10px; }
  .detail-price { font-family: 'Fraunces', serif; font-size: 26px; font-weight: 700; color: var(--sage-dark); }
  .detail-tags { display: flex; gap: 5px; flex-wrap: wrap; margin-bottom: 12px; }
  .detail-desc { font-size: 13px; color: var(--text-mid); line-height: 1.6; margin-bottom: 14px; }
  .detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 18px; }
  .detail-cell { background: var(--warm-white); border-radius: var(--radius-sm); padding: 9px 11px; }
  .detail-cell-label { font-size: 9px; font-weight: 800; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 2px; }
  .detail-cell-val { font-weight: 700; font-size: 13px; color: var(--text-dark); }
  .contact-btn {
    width: 100%; padding: 12px; background: var(--coral); color: white; border: none; border-radius: 30px;
    font-family: 'Nunito', sans-serif; font-weight: 800; font-size: 14px; cursor: pointer; transition: all 0.2s;
    display: flex; align-items: center; justify-content: center; gap: 6px;
  }
  .contact-btn:hover { background: #e8663f; }
  .close-btn {
    width: 100%; margin-top: 8px; padding: 10px; border: 1.5px solid var(--mint-dark); border-radius: 30px;
    background: transparent; font-family: 'Nunito', sans-serif; font-weight: 700; font-size: 13px; cursor: pointer; color: var(--text-mid);
  }

  /* PROFILE */
  .profile-card { background: white; border-radius: var(--radius); margin: 14px; padding: 22px; box-shadow: var(--shadow-sm); text-align: center; }
  .profile-avatar { width: 68px; height: 68px; border-radius: 50%; background: linear-gradient(135deg,var(--mint),var(--sage)); display: flex; align-items: center; justify-content: center; font-size: 30px; margin: 0 auto 11px; }
  .profile-name { font-family: 'Fraunces', serif; font-size: 19px; font-weight: 700; color: var(--text-dark); margin-bottom: 3px; }
  .profile-sub { font-size: 12px; color: var(--text-light); font-weight: 600; }
  .profile-stats { display: flex; gap: 16px; justify-content: center; margin-top: 14px; }
  .pstat-num { font-family: 'Fraunces', serif; font-size: 20px; font-weight: 700; color: var(--sage-dark); }
  .pstat-lbl { font-size: 10px; font-weight: 700; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.4px; }
  .profile-section { margin: 0 14px 14px; }
  .psec-title { font-size: 11px; font-weight: 800; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 9px; }
  .prow { background: white; border-radius: var(--radius-sm); padding: 13px 14px; display: flex; align-items: center; justify-content: space-between; box-shadow: var(--shadow-sm); margin-bottom: 7px; cursor: pointer; transition: all 0.18s; }
  .prow:hover { box-shadow: var(--shadow-md); }
  .prow-left { display: flex; align-items: center; gap: 11px; }
  .prow-icon { font-size: 17px; }
  .prow-label { font-weight: 700; font-size: 13px; color: var(--text-dark); }
  .prow-arrow { color: var(--text-light); }

  /* LOADING / TOAST */
  .loading { text-align: center; padding: 60px; }
  .spinner { display: inline-block; width: 34px; height: 34px; border: 3px solid var(--mint-dark); border-top-color: var(--sage); border-radius: 50%; animation: spin 0.8s linear infinite; margin-bottom: 10px; }
  @keyframes spin { to { transform: rotate(360deg); } }
  .toast {
    position: fixed; bottom: calc(var(--bnav-h) + 10px); left: 50%; transform: translateX(-50%);
    background: var(--text-dark); color: white; padding: 9px 20px; border-radius: 30px;
    font-weight: 700; font-size: 13px; z-index: 300; box-shadow: var(--shadow-lg);
    animation: toastIn 0.26s ease; white-space: nowrap;
  }
  .toast.success { background: var(--sage-dark); }
  .toast.error { background: #c0392b; }
  @keyframes toastIn { from { opacity:0; transform:translateX(-50%) translateY(14px); } to { opacity:1; transform:translateX(-50%) translateY(0); } }
  @keyframes popIn { from { transform:scale(0.4); opacity:0; } to { transform:scale(1); opacity:1; } }

  /* PAGE HEADER */
  .page-header { padding: 16px 0 10px; }
  .page-title { font-family: 'Fraunces', serif; font-size: 22px; font-weight: 700; color: var(--text-dark); }
  .page-sub { font-size: 12px; color: var(--text-light); font-weight: 600; margin-top: 2px; }

  @media (min-width: 600px) {
    .grid { grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); }
    .overlay { align-items: center; }
    .sheet { max-width: 460px; margin: auto; border-radius: 20px; }
  }
`;

// ============================================================
// SMALL COMPONENTS
// ============================================================

function Tag({ label, type }) {
  const cls = type === "size" ? "tag-size"
    : type === "gender" ? `tag-${label.toLowerCase()}`
    : `tag-${label.toLowerCase().replace(" ", "-")}`;
  return <span className={`tag ${cls}`}>{label}</span>;
}

function Toast({ message, type }) {
  return <div className={`toast ${type}`}>{message}</div>;
}

function ListingCard({ listing, userLocation, onOpen, liked, onLike }) {
  const dist = userLocation && listing.lat && listing.lng
    ? getDistance(userLocation.lat, userLocation.lng, listing.lat, listing.lng)
    : null;
  return (
    <div className="card-wrap">
      <div className="card" onClick={() => onOpen(listing)}>
        {listing.image_url
          ? <img className="card-img" src={listing.image_url} alt={listing.title} />
          : <div className="card-ph">👕</div>
        }
        <div className="card-body">
          <div className="card-price">${listing.price}</div>
          <div className="card-title">{listing.title}</div>
          <div className="card-tags">
            <Tag label={listing.size} type="size" />
            <Tag label={listing.gender} type="gender" />
            <Tag label={listing.condition} type="condition" />
          </div>
          <div className="card-meta">
            <div className="card-seller">{listing.seller_name}</div>
            {dist !== null && <div className="card-dist">📍 {dist.toFixed(1)}mi</div>}
          </div>
        </div>
      </div>
      <button className="like-btn" onClick={e => { e.stopPropagation(); onLike(listing.id); }}>
        {liked ? "❤️" : "🤍"}
      </button>
    </div>
  );
}

// ── STRIPE DEMO CHECKOUT ──────────────────────────────────────
function StripeCheckout({ listing, onClose, onSuccess }) {
  const [step, setStep] = useState("form"); // "form" | "processing" | "success"
  const [card, setCard] = useState({ number:"", expiry:"", cvc:"", name:"", zip:"" });
  const [errors, setErrors] = useState({});

  const formatCardNum = v => v.replace(/\D/g,"").slice(0,16).replace(/(.{4})/g,"$1 ").trim();
  const formatExpiry = v => { const d=v.replace(/\D/g,"").slice(0,4); return d.length>2?d.slice(0,2)+"/"+d.slice(2):d; };
  const formatCvc = v => v.replace(/\D/g,"").slice(0,4);
  const formatZip = v => v.replace(/\D/g,"").slice(0,5);

  const cardBrand = () => {
    const n = card.number.replace(/\s/g,"");
    if (n.startsWith("4")) return "💳 Visa";
    if (n.startsWith("5")) return "💳 Mastercard";
    if (n.startsWith("3")) return "💳 Amex";
    return "💳";
  };

  const validate = () => {
    const e = {};
    const n = card.number.replace(/\s/g,"");
    if (n.length < 16) e.number = "Enter a valid 16-digit card number";
    if (card.expiry.length < 5) e.expiry = "Enter expiry MM/YY";
    if (card.cvc.length < 3) e.cvc = "Enter CVV";
    if (!card.name.trim()) e.name = "Enter name on card";
    if (card.zip.length < 5) e.zip = "Enter ZIP code";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handlePay = () => {
    if (!validate()) return;
    setStep("processing");
    setTimeout(() => setStep("success"), 2200);
  };

  const fee = (listing.price * 0.029 + 0.30).toFixed(2);
  const total = (parseFloat(listing.price) + parseFloat(fee)).toFixed(2);

  // ── SUCCESS SCREEN ──
  if (step === "success") return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="sheet">
        <div className="sheet-handle" />
        <div style={{ padding:"40px 24px 40px", textAlign:"center" }}>
          <div style={{ fontSize:64, marginBottom:16, animation:"popIn 0.4s cubic-bezier(0.34,1.6,0.64,1)" }}>🎉</div>
          <div style={{ fontFamily:"'Fraunces',serif", fontSize:24, fontWeight:700, color:"var(--text-dark)", marginBottom:8 }}>Purchase Complete!</div>
          <div style={{ fontSize:14, color:"var(--text-mid)", fontWeight:600, lineHeight:1.6, marginBottom:24 }}>
            You bought <strong>{listing.title}</strong> for <strong>${listing.price}</strong>.<br/>
            The seller will be notified to arrange pickup or shipping.
          </div>
          <div style={{ background:"var(--mint)", borderRadius:"var(--radius)", padding:"16px 20px", marginBottom:24, textAlign:"left" }}>
            <div style={{ fontSize:11, fontWeight:800, color:"var(--sage-dark)", textTransform:"uppercase", letterSpacing:"0.5px", marginBottom:10 }}>Order Summary</div>
            <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, fontWeight:700, color:"var(--text-dark)", marginBottom:6 }}><span>{listing.title}</span><span>${listing.price}</span></div>
            <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, fontWeight:600, color:"var(--text-mid)", marginBottom:10 }}><span>Processing fee</span><span>${fee}</span></div>
            <div style={{ borderTop:"1.5px solid var(--mint-dark)", paddingTop:8, display:"flex", justifyContent:"space-between", fontSize:14, fontWeight:800, color:"var(--sage-dark)" }}><span>Total charged</span><span>${total}</span></div>
          </div>
          <div style={{ fontSize:11, color:"var(--text-light)", fontWeight:600, marginBottom:24 }}>
            🔒 This was a demo — no real charge was made.<br/>Use Stripe test card 4242 4242 4242 4242 in production.
          </div>
          <button className="submit-btn" style={{ background:"var(--sage)" }} onClick={onClose}>← Back to Browsing</button>
        </div>
      </div>
    </div>
  );

  // ── PROCESSING SCREEN ──
  if (step === "processing") return (
    <div className="overlay">
      <div className="sheet">
        <div className="sheet-handle" />
        <div style={{ padding:"60px 24px", textAlign:"center" }}>
          <div style={{ width:52, height:52, border:"4px solid var(--mint-dark)", borderTopColor:"var(--sage)", borderRadius:"50%", animation:"spin 0.8s linear infinite", margin:"0 auto 20px" }} />
          <div style={{ fontFamily:"'Fraunces',serif", fontSize:20, fontWeight:700, color:"var(--text-dark)", marginBottom:8 }}>Processing Payment…</div>
          <div style={{ fontSize:13, color:"var(--text-light)", fontWeight:600 }}>Contacting Stripe securely</div>
        </div>
      </div>
    </div>
  );

  // ── PAYMENT FORM ──
  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="sheet">
        <div className="sheet-handle" />
        <div className="sheet-header">
          <div className="sheet-title">Checkout</div>
          <button className="sheet-close" onClick={onClose}>×</button>
        </div>
        <div className="sheet-body">

          {/* Order summary */}
          <div style={{ background:"var(--warm-white)", border:"1.5px solid var(--mint-dark)", borderRadius:"var(--radius)", padding:"12px 14px", marginBottom:16, display:"flex", gap:12, alignItems:"center" }}>
            {listing.image_url
              ? <img src={listing.image_url} alt={listing.title} style={{ width:52, height:52, borderRadius:8, objectFit:"cover", flexShrink:0 }} />
              : <div style={{ width:52, height:52, borderRadius:8, background:"linear-gradient(135deg,var(--mint),var(--lavender))", display:"flex", alignItems:"center", justifyContent:"center", fontSize:24, flexShrink:0 }}>👕</div>
            }
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:800, fontSize:13, color:"var(--text-dark)", marginBottom:2 }}>{listing.title}</div>
              <div style={{ fontSize:11, color:"var(--text-light)", fontWeight:600 }}>Size {listing.size} · {listing.condition} · Sold by {listing.seller_name}</div>
            </div>
            <div style={{ fontFamily:"'Fraunces',serif", fontSize:18, fontWeight:700, color:"var(--sage-dark)", flexShrink:0 }}>${listing.price}</div>
          </div>

          {/* Stripe demo notice */}
          <div style={{ background:"#f0f9ff", border:"1.5px solid #bae0fd", borderRadius:"var(--radius-sm)", padding:"9px 12px", marginBottom:14, display:"flex", gap:8, alignItems:"flex-start" }}>
            <span style={{ fontSize:14 }}>ℹ️</span>
            <div style={{ fontSize:11, fontWeight:600, color:"#0369a1", lineHeight:1.5 }}>
              <strong>Demo Mode.</strong> Use test card <strong>4242 4242 4242 4242</strong>, any future expiry, any CVC &amp; ZIP.
            </div>
          </div>

          {/* Card number */}
          <div className="fg full" style={{ marginBottom:10 }}>
            <label className="fl" style={{ display:"flex", justifyContent:"space-between" }}>
              <span>Card Number</span>
              <span style={{ color:"var(--sage)", textTransform:"none", letterSpacing:0, fontSize:10 }}>{cardBrand()}</span>
            </label>
            <input className="fi" placeholder="4242 4242 4242 4242" value={card.number}
              onChange={e => setCard(p=>({...p, number: formatCardNum(e.target.value)}))}
              style={{ letterSpacing:"1px", borderColor: errors.number ? "#e53e3e" : "" }}
            />
            {errors.number && <div style={{ fontSize:10, color:"#e53e3e", fontWeight:700, marginTop:2 }}>{errors.number}</div>}
          </div>

          {/* Expiry + CVC */}
          <div className="fgrid" style={{ marginBottom:10 }}>
            <div className="fg">
              <label className="fl">Expiry Date</label>
              <input className="fi" placeholder="MM/YY" value={card.expiry}
                onChange={e => setCard(p=>({...p, expiry: formatExpiry(e.target.value)}))}
                style={{ borderColor: errors.expiry ? "#e53e3e" : "" }}
              />
              {errors.expiry && <div style={{ fontSize:10, color:"#e53e3e", fontWeight:700, marginTop:2 }}>{errors.expiry}</div>}
            </div>
            <div className="fg">
              <label className="fl">CVV</label>
              <input className="fi" placeholder="123" value={card.cvc}
                onChange={e => setCard(p=>({...p, cvc: formatCvc(e.target.value)}))}
                style={{ borderColor: errors.cvc ? "#e53e3e" : "" }}
              />
              {errors.cvc && <div style={{ fontSize:10, color:"#e53e3e", fontWeight:700, marginTop:2 }}>{errors.cvc}</div>}
            </div>
          </div>

          {/* Name */}
          <div className="fg full" style={{ marginBottom:10 }}>
            <label className="fl">Name on Card</label>
            <input className="fi" placeholder="Sarah Miller" value={card.name}
              onChange={e => setCard(p=>({...p, name: e.target.value}))}
              style={{ borderColor: errors.name ? "#e53e3e" : "" }}
            />
            {errors.name && <div style={{ fontSize:10, color:"#e53e3e", fontWeight:700, marginTop:2 }}>{errors.name}</div>}
          </div>

          {/* ZIP */}
          <div className="fg full" style={{ marginBottom:16 }}>
            <label className="fl">Billing ZIP Code</label>
            <input className="fi" placeholder="78701" value={card.zip}
              onChange={e => setCard(p=>({...p, zip: formatZip(e.target.value)}))}
              style={{ borderColor: errors.zip ? "#e53e3e" : "" }}
            />
            {errors.zip && <div style={{ fontSize:10, color:"#e53e3e", fontWeight:700, marginTop:2 }}>{errors.zip}</div>}
          </div>

          {/* Price breakdown */}
          <div style={{ background:"var(--warm-white)", borderRadius:"var(--radius-sm)", padding:"12px 14px", marginBottom:14 }}>
            <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, fontWeight:600, color:"var(--text-mid)", marginBottom:5 }}><span>Item price</span><span>${listing.price}</span></div>
            <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, fontWeight:600, color:"var(--text-mid)", marginBottom:8 }}><span>Processing fee (2.9% + $0.30)</span><span>${fee}</span></div>
            <div style={{ borderTop:"1.5px solid var(--mint-dark)", paddingTop:8, display:"flex", justifyContent:"space-between", fontSize:14, fontWeight:800, color:"var(--text-dark)" }}><span>Total</span><span>${total}</span></div>
          </div>

          {/* Pay button */}
          <button className="submit-btn" style={{ background:"#635bff", gap:8 }} onClick={handlePay}>
            <span>🔒</span> Pay ${total} with Stripe
          </button>

          {/* Stripe branding */}
          <div style={{ textAlign:"center", marginTop:10, fontSize:11, color:"var(--text-light)", fontWeight:600, display:"flex", alignItems:"center", justifyContent:"center", gap:5 }}>
            <span>Powered by</span>
            <span style={{ fontWeight:900, color:"#635bff", fontSize:12 }}>Stripe</span>
            <span>· 🔒 SSL Encrypted</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── ITEM DETAIL SHEET ─────────────────────────────────────────
function DetailSheet({ listing, userLocation, onClose }) {
  const [showCheckout, setShowCheckout] = useState(false);
  const dist = userLocation && listing.lat && listing.lng
    ? getDistance(userLocation.lat, userLocation.lng, listing.lat, listing.lng)
    : null;

  if (showCheckout) return (
    <StripeCheckout listing={listing} onClose={onClose} onSuccess={onClose} />
  );

  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="sheet">
        <div className="sheet-handle" />
        {listing.image_url
          ? <img className="detail-img" src={listing.image_url} alt={listing.title} style={{ marginTop: 10 }} />
          : <div style={{ width:"100%",aspectRatio:"4/3",background:"linear-gradient(135deg,var(--mint),var(--lavender))",display:"flex",alignItems:"center",justifyContent:"center",fontSize:60,marginTop:10 }}>👕</div>
        }
        <div className="detail-body">
          <div className="detail-top">
            <div className="detail-title">{listing.title}</div>
            <div className="detail-price">${listing.price}</div>
          </div>
          <div className="detail-tags">
            <Tag label={listing.size} type="size" />
            <Tag label={listing.gender} type="gender" />
            <Tag label={listing.condition} type="condition" />
            {listing.category && <span className="tag" style={{ background:"var(--warm-white)",color:"var(--text-mid)",border:"1px solid var(--mint-dark)" }}>{listing.category}</span>}
          </div>
          {listing.description && <div className="detail-desc">{listing.description}</div>}
          <div className="detail-grid">
            <div className="detail-cell"><div className="detail-cell-label">Seller</div><div className="detail-cell-val">{listing.seller_name}</div></div>
            {dist !== null && <div className="detail-cell"><div className="detail-cell-label">Distance</div><div className="detail-cell-val">{dist.toFixed(1)} mi away</div></div>}
            <div className="detail-cell"><div className="detail-cell-label">Size</div><div className="detail-cell-val">{listing.size}</div></div>
            <div className="detail-cell"><div className="detail-cell-label">Condition</div><div className="detail-cell-val">{listing.condition}</div></div>
          </div>
          <button className="submit-btn" style={{ background:"#635bff", marginTop:0 }} onClick={() => setShowCheckout(true)}>
            🛒 Purchase — ${listing.price}
          </button>
          <button className="close-btn" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

function SellSheet({ onClose, onSuccess }) {
  const [form, setForm] = useState({ title:"",price:"",size:"",gender:"",category:"",condition:"",description:"",seller_name:"" });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [geoCoords, setGeoCoords] = useState(null);
  const fileRef = useRef();

  const handleImage = e => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleGeo = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      pos => setGeoCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => alert("Could not get location.")
    );
  };

  const handleSubmit = async () => {
    if (!form.title || !form.price || !form.size || !form.gender || !form.condition || !form.seller_name) {
      alert("Please fill in all required fields.");
      return;
    }
    setLoading(true);
    try {
      let image_url = null;
      if (imageFile) {
        const path = `${Date.now()}_${imageFile.name}`;
        image_url = await supabase.storage.upload("listings", path, imageFile);
      }
      await supabase.query("listings", {
        method: "POST",
        body: JSON.stringify({ ...form, price: parseFloat(form.price), image_url, lat: geoCoords?.lat || null, lng: geoCoords?.lng || null }),
      });
      onSuccess("Listing posted! 🎉");
    } catch {
      onSuccess("Posted! (Demo mode — configure Supabase to persist)");
    }
    setLoading(false);
    onClose();
  };

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="sheet">
        <div className="sheet-handle" />
        <div className="sheet-header">
          <div className="sheet-title">Post a Listing</div>
          <button className="sheet-close" onClick={onClose}>×</button>
        </div>
        <div className="sheet-body">
          <div className="notice">⚡ Update SUPABASE_URL & SUPABASE_ANON_KEY to connect your backend.</div>
          <div className={`img-zone ${imagePreview ? "filled" : ""}`} onClick={() => fileRef.current.click()}>
            {imagePreview
              ? <img src={imagePreview} className="img-preview" alt="preview" />
              : <><div style={{ fontSize:32,marginBottom:6 }}>📷</div><div style={{ fontWeight:700,color:"var(--text-mid)",fontSize:14 }}>Add a photo</div><div style={{ fontSize:11,color:"var(--text-light)",marginTop:2 }}>Tap to upload</div></>
            }
          </div>
          <input type="file" accept="image/*" ref={fileRef} style={{ display:"none" }} onChange={handleImage} />
          <div className="fgrid">
            <div className="fg full"><label className="fl">Title *</label><input className="fi" placeholder="e.g. Gap Denim Jacket" value={form.title} onChange={e => f("title",e.target.value)} /></div>
            <div className="fg"><label className="fl">Price ($) *</label><input className="fi" type="number" placeholder="0.00" min="0" value={form.price} onChange={e => f("price",e.target.value)} /></div>
            <div className="fg"><label className="fl">Seller Name *</label><input className="fi" placeholder="Your name" value={form.seller_name} onChange={e => f("seller_name",e.target.value)} /></div>
            <div className="fg"><label className="fl">Size *</label><select className="fs" value={form.size} onChange={e => f("size",e.target.value)}><option value="">Select</option>{SIZES.map(s=><option key={s} value={s}>{s}</option>)}</select></div>
            <div className="fg"><label className="fl">Gender *</label><select className="fs" value={form.gender} onChange={e => f("gender",e.target.value)}><option value="">Select</option>{GENDERS.map(g=><option key={g} value={g}>{g}</option>)}</select></div>
            <div className="fg"><label className="fl">Category</label><select className="fs" value={form.category} onChange={e => f("category",e.target.value)}><option value="">Select</option>{CATEGORIES.map(c=><option key={c} value={c}>{c}</option>)}</select></div>
            <div className="fg"><label className="fl">Condition *</label><select className="fs" value={form.condition} onChange={e => f("condition",e.target.value)}><option value="">Select</option>{CONDITIONS.map(c=><option key={c} value={c}>{c}</option>)}</select></div>
            <div className="fg full"><label className="fl">Description</label><textarea className="fta" placeholder="Describe the item..." value={form.description} onChange={e => f("description",e.target.value)} /></div>
            <div className="fg full">
              <label className="fl">Location</label>
              <button type="button" className={`loc-row-btn ${geoCoords?"active":""}`} onClick={handleGeo}>
                📍 {geoCoords ? `Location set (${geoCoords.lat.toFixed(3)}, ${geoCoords.lng.toFixed(3)})` : "Use My Location"}
              </button>
            </div>
          </div>
          <button className="submit-btn" onClick={handleSubmit} disabled={loading}>
            {loading ? "Posting..." : "🚀 Post Listing"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// PAGES
// ============================================================

function BrowsePage({ listings, userLocation, getLocation, locationLoading, likedIds, onLike, onOpen }) {
  const [search, setSearch] = useState("");
  const [activeGenders, setActiveGenders] = useState([]);
  const [size, setSize] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [maxDistance, setMaxDistance] = useState("");
  const [sort, setSort] = useState("newest");

  const toggleGender = g => setActiveGenders(p => p.includes(g) ? p.filter(x=>x!==g) : [...p,g]);
  const hasFilters = search || activeGenders.length || size || maxPrice || maxDistance;
  const clear = () => { setSearch(""); setActiveGenders([]); setSize(""); setMaxPrice(""); setMaxDistance(""); };

  const filtered = listings.filter(l => {
    if (search && !l.title?.toLowerCase().includes(search.toLowerCase()) && !l.description?.toLowerCase().includes(search.toLowerCase())) return false;
    if (activeGenders.length && !activeGenders.includes(l.gender)) return false;
    if (size && l.size !== size) return false;
    if (maxPrice && parseFloat(l.price) > parseFloat(maxPrice)) return false;
    if (maxDistance && userLocation && l.lat && l.lng && getDistance(userLocation.lat, userLocation.lng, l.lat, l.lng) > parseFloat(maxDistance)) return false;
    return true;
  }).sort((a,b) => {
    if (sort==="price-asc") return a.price-b.price;
    if (sort==="price-desc") return b.price-a.price;
    if (sort==="distance" && userLocation) {
      return (a.lat ? getDistance(userLocation.lat,userLocation.lng,a.lat,a.lng) : 9999) -
             (b.lat ? getDistance(userLocation.lat,userLocation.lng,b.lat,b.lng) : 9999);
    }
    return new Date(b.created_at)-new Date(a.created_at);
  });

  return (
    <>
      <div className="search-strip">
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input className="search-input" placeholder="Search kids clothing..." value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
        <button className={`loc-btn ${userLocation?"active":""}`} onClick={getLocation} disabled={locationLoading} title="Use my location">
          {locationLoading ? "⌛" : "📍"}
        </button>
      </div>
      <div className="filter-strip">
        {GENDERS.map(g=>(
          <button key={g} className={`fchip ${activeGenders.includes(g)?"active":""}`} onClick={()=>toggleGender(g)}>{g}</button>
        ))}
        <div className="fdivider" />
        <select className={`fselect ${size?"on":""}`} value={size} onChange={e=>setSize(e.target.value)}>
          <option value="">Size</option>
          {SIZES.map(s=><option key={s} value={s}>{s}</option>)}
        </select>
        <select className={`fselect ${maxPrice?"on":""}`} value={maxPrice} onChange={e=>setMaxPrice(e.target.value)}>
          <option value="">Price</option>
          <option value="5">Under $5</option>
          <option value="10">Under $10</option>
          <option value="15">Under $15</option>
          <option value="25">Under $25</option>
          <option value="50">Under $50</option>
        </select>
        <select className={`fselect ${maxDistance?"on":""}`} value={maxDistance} onChange={e=>setMaxDistance(e.target.value)} disabled={!userLocation} title={!userLocation?"Enable location first":""}>
          <option value="">Distance</option>
          <option value="1">1 mi</option>
          <option value="5">5 mi</option>
          <option value="10">10 mi</option>
          <option value="25">25 mi</option>
        </select>
        {hasFilters && <button className="fclear" onClick={clear}>✕ Clear</button>}
      </div>
      <div className="main">
        <div className="results-bar">
          <div className="results-count">{filtered.length} item{filtered.length!==1?"s":""}</div>
          <select className="sort-pill" value={sort} onChange={e=>setSort(e.target.value)}>
            <option value="newest">Newest</option>
            <option value="price-asc">Price ↑</option>
            <option value="price-desc">Price ↓</option>
            {userLocation && <option value="distance">Nearest</option>}
          </select>
        </div>
        {filtered.length===0
          ? <div className="empty"><div className="empty-icon">🧺</div><div className="empty-title">Nothing here yet</div><div className="empty-sub">Try adjusting your filters</div></div>
          : <div className="grid">{filtered.map(l=><ListingCard key={l.id} listing={l} userLocation={userLocation} onOpen={onOpen} liked={likedIds.has(l.id)} onLike={onLike} />)}</div>
        }
      </div>
    </>
  );
}

function LikedPage({ listings, likedIds, userLocation, onLike, onOpen }) {
  const liked = listings.filter(l => likedIds.has(l.id));
  return (
    <div className="main">
      <div className="page-header">
        <div className="page-title">Saved Items</div>
        <div className="page-sub">{liked.length} item{liked.length!==1?"s":""} saved</div>
      </div>
      {liked.length===0
        ? <div className="empty"><div className="empty-icon">🤍</div><div className="empty-title">No saved items</div><div className="empty-sub">Tap the heart on any listing to save it</div></div>
        : <div className="grid">{liked.map(l=><ListingCard key={l.id} listing={l} userLocation={userLocation} onOpen={onOpen} liked={true} onLike={onLike} />)}</div>
      }
    </div>
  );
}

function ProfilePage({ onSell, showToast }) {
  const saved = (() => { try { return JSON.parse(localStorage.getItem("kt_profile") || "{}"); } catch { return {}; } })();
  const [editing, setEditing] = useState(!saved.name);
  const [profile, setProfile] = useState({
    name: saved.name || "", location: saved.location || "", bio: saved.bio || "",
    email: saved.email || "", phone: saved.phone || "", avatar: saved.avatar || "",
  });
  const [draft, setDraft] = useState({ ...profile });
  const [avatarPreview, setAvatarPreview] = useState(saved.avatar || "");
  const avatarRef = useRef();
  const AVATARS = ["👤","👩","👨","👩‍👧","👨‍👦","👩‍👧‍👦","👨‍👩‍👧","🧑","👩‍🦱","👩‍🦰","👨‍🦳","🧔"];

  const handleAvatarImg = e => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => { setAvatarPreview(ev.target.result); setDraft(p=>({...p,avatar:ev.target.result})); };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!draft.name.trim()) { showToast("Please enter your name.", "error"); return; }
    const updated = { ...draft, avatar: avatarPreview };
    setProfile(updated);
    localStorage.setItem("kt_profile", JSON.stringify(updated));
    setEditing(false);
    showToast("Profile saved! ✅");
  };

  const AvatarDisplay = ({ src, size = 72 }) => (
    <div style={{ width:size, height:size, borderRadius:"50%", background:"linear-gradient(135deg,var(--mint),var(--sage))", display:"flex", alignItems:"center", justifyContent:"center", overflow:"hidden", border:"2px solid var(--mint-dark)", flexShrink:0 }}>
      {src && src.startsWith("data:")
        ? <img src={src} style={{ width:"100%", height:"100%", objectFit:"cover" }} alt="avatar" />
        : <span style={{ fontSize: size * 0.44 }}>{src || "👤"}</span>
      }
    </div>
  );

  // ── EDIT / SETUP FORM ──
  if (editing) return (
    <div className="main" style={{ paddingBottom:32 }}>
      <div className="page-header">
        <div className="page-title">{profile.name ? "Edit Profile" : "Set Up Profile"}</div>
        <div className="page-sub">Your info is shown to buyers and sellers</div>
      </div>

      {/* Avatar */}
      <div style={{ background:"white", borderRadius:"var(--radius)", padding:"18px", marginBottom:12, boxShadow:"var(--shadow-sm)" }}>
        <div className="fl" style={{ marginBottom:10 }}>Profile Photo</div>
        <div style={{ display:"flex", alignItems:"center", gap:14 }}>
          <AvatarDisplay src={avatarPreview} size={64} />
          <div style={{ flex:1 }}>
            <button onClick={() => avatarRef.current.click()} style={{ width:"100%", padding:"8px 12px", border:"1.5px dashed var(--mint-dark)", borderRadius:"var(--radius-sm)", background:"var(--warm-white)", fontFamily:"'Nunito',sans-serif", fontWeight:700, fontSize:12, color:"var(--text-mid)", cursor:"pointer", marginBottom:8 }}>
              📷 Upload a Photo
            </button>
            <input type="file" accept="image/*" ref={avatarRef} style={{ display:"none" }} onChange={handleAvatarImg} />
            <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
              {AVATARS.map(em=>(
                <button key={em} onClick={()=>{ setAvatarPreview(em); setDraft(p=>({...p,avatar:em})); }}
                  style={{ width:30, height:30, border: avatarPreview===em ? "2px solid var(--sage)" : "1.5px solid var(--mint-dark)", borderRadius:"50%", background: avatarPreview===em ? "var(--mint)" : "var(--warm-white)", cursor:"pointer", fontSize:15, display:"flex", alignItems:"center", justifyContent:"center" }}>
                  {em}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Fields */}
      <div style={{ background:"white", borderRadius:"var(--radius)", padding:"18px", boxShadow:"var(--shadow-sm)", marginBottom:12 }}>
        <div className="fgrid">
          <div className="fg full">
            <label className="fl">Full Name *</label>
            <input className="fi" placeholder="e.g. Sarah Miller" value={draft.name} onChange={e=>setDraft(p=>({...p,name:e.target.value}))} />
          </div>
          <div className="fg full">
            <label className="fl">City / Neighborhood</label>
            <input className="fi" placeholder="e.g. Austin, TX" value={draft.location} onChange={e=>setDraft(p=>({...p,location:e.target.value}))} />
          </div>
          <div className="fg full">
            <label className="fl">About You</label>
            <textarea className="fta" placeholder="e.g. Mom of 2, selling outgrown clothes 0–5T!" value={draft.bio} onChange={e=>setDraft(p=>({...p,bio:e.target.value}))} style={{ minHeight:64 }} />
          </div>
          <div className="fg">
            <label className="fl">Email</label>
            <input className="fi" type="email" placeholder="you@email.com" value={draft.email} onChange={e=>setDraft(p=>({...p,email:e.target.value}))} />
          </div>
          <div className="fg">
            <label className="fl">Phone (optional)</label>
            <input className="fi" type="tel" placeholder="555-000-0000" value={draft.phone} onChange={e=>setDraft(p=>({...p,phone:e.target.value}))} />
          </div>
        </div>
      </div>

      <button className="submit-btn" onClick={handleSave}>✅ Save Profile</button>
      {profile.name && (
        <button onClick={() => { setDraft({...profile}); setAvatarPreview(profile.avatar); setEditing(false); }}
          style={{ width:"100%", marginTop:10, padding:"11px", border:"1.5px solid var(--mint-dark)", borderRadius:30, background:"transparent", fontFamily:"'Nunito',sans-serif", fontWeight:700, fontSize:13, cursor:"pointer", color:"var(--text-mid)" }}>
          Cancel
        </button>
      )}
    </div>
  );

  // ── PROFILE VIEW ──
  return (
    <>
      <div className="profile-card">
        <AvatarDisplay src={profile.avatar} size={72} />
        <div style={{ marginTop:11 }}>
          <div className="profile-name">{profile.name}</div>
          {profile.location && <div className="profile-sub">📍 {profile.location}</div>}
          {profile.bio && <div style={{ fontSize:12, color:"var(--text-mid)", marginTop:8, lineHeight:1.5, fontWeight:600, maxWidth:260, margin:"8px auto 0" }}>{profile.bio}</div>}
        </div>
        <div className="profile-stats">
          <div><div className="pstat-num">0</div><div className="pstat-lbl">Listings</div></div>
          <div><div className="pstat-num">0</div><div className="pstat-lbl">Sold</div></div>
          <div><div className="pstat-num">⭐–</div><div className="pstat-lbl">Rating</div></div>
        </div>
        <button onClick={() => { setDraft({...profile}); setAvatarPreview(profile.avatar); setEditing(true); }}
          style={{ marginTop:14, padding:"8px 22px", border:"1.5px solid var(--mint-dark)", borderRadius:30, background:"var(--warm-white)", fontFamily:"'Nunito',sans-serif", fontWeight:700, fontSize:12, cursor:"pointer", color:"var(--text-mid)" }}>
          ✏️ Edit Profile
        </button>
      </div>

      {(profile.email || profile.phone) && (
        <div className="profile-section">
          <div className="psec-title">Contact</div>
          {profile.email && <div className="prow"><div className="prow-left"><span className="prow-icon">✉️</span><span className="prow-label">{profile.email}</span></div></div>}
          {profile.phone && <div className="prow"><div className="prow-left"><span className="prow-icon">📞</span><span className="prow-label">{profile.phone}</span></div></div>}
        </div>
      )}
      <div className="profile-section">
        <div className="psec-title">Selling</div>
        <div className="prow" onClick={onSell}><div className="prow-left"><span className="prow-icon">➕</span><span className="prow-label">Post a Listing</span></div><span className="prow-arrow">›</span></div>
        <div className="prow"><div className="prow-left"><span className="prow-icon">📦</span><span className="prow-label">My Listings</span></div><span className="prow-arrow">›</span></div>
      </div>
      <div className="profile-section">
        <div className="psec-title">Account</div>
        <div className="prow"><div className="prow-left"><span className="prow-icon">⚙️</span><span className="prow-label">Settings</span></div><span className="prow-arrow">›</span></div>
        <div className="prow"><div className="prow-left"><span className="prow-icon">🔔</span><span className="prow-label">Notifications</span></div><span className="prow-arrow">›</span></div>
        <div className="prow"><div className="prow-left"><span className="prow-icon">❓</span><span className="prow-label">Help & Support</span></div><span className="prow-arrow">›</span></div>
      </div>
    </>
  );
}

// ============================================================
// ROOT APP
// ============================================================
export default function KidsThrift() {
  const [tab, setTab] = useState("home");
  const [listings, setListings] = useState(DEMO_LISTINGS);
  const [loading, setLoading] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [likedIds, setLikedIds] = useState(new Set());
  const [showSell, setShowSell] = useState(false);
  const [selectedListing, setSelectedListing] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const data = await supabase.query("listings?order=created_at.desc&limit=100");
        if (data?.length) setListings(data);
      } catch { /* demo mode */ }
      setLoading(false);
    })();
  }, []);

  const getLocation = () => {
    if (!navigator.geolocation) { showToast("Geolocation not supported.", "error"); return; }
    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      pos => { setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setLocationLoading(false); showToast("📍 Location enabled!"); },
      () => { showToast("Couldn't get location.", "error"); setLocationLoading(false); }
    );
  };

  const onLike = id => setLikedIds(prev => {
    const next = new Set(prev);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  });

  return (
    <>
      <style>{styles}</style>
      <div className="app">
        {/* TOP NAV */}
        <nav className="topnav">
          <div className="logo" onClick={() => setTab("home")}>
            <div className="logo-dot" />
            KidsThrift
          </div>
          <button className="sell-btn" onClick={() => setShowSell(true)}>+ Sell</button>
        </nav>

        {/* SLOGAN */}
        <div className="slogan">Little finds, Big savings</div>

        {/* PAGE */}
        {loading ? (
          <div className="loading"><div className="spinner" /></div>
        ) : tab === "home" ? (
          <BrowsePage listings={listings} userLocation={userLocation} getLocation={getLocation} locationLoading={locationLoading} likedIds={likedIds} onLike={onLike} onOpen={setSelectedListing} />
        ) : tab === "liked" ? (
          <LikedPage listings={listings} likedIds={likedIds} userLocation={userLocation} onLike={onLike} onOpen={setSelectedListing} />
        ) : (
          <ProfilePage onSell={() => setShowSell(true)} showToast={showToast} />
        )}

        {/* BOTTOM NAV */}
        <div className="bnav">
          <button className={`bnav-tab ${tab==="home"?"active":""}`} onClick={() => setTab("home")}>
            <span className="bnav-icon">🏠</span>Home
          </button>
          <button className={`bnav-tab ${tab==="liked"?"active":""}`} onClick={() => setTab("liked")}>
            <span className="bnav-icon">{likedIds.size>0?"❤️":"🤍"}</span>Saved
          </button>
          <button className="bnav-sell" onClick={() => setShowSell(true)}>
            <div className="bnav-sell-circle">＋</div>
            <span className="bnav-sell-label">Sell</span>
          </button>
          <button className={`bnav-tab ${tab==="profile"?"active":""}`} onClick={() => setTab("profile")}>
            <span className="bnav-icon">👤</span>Profile
          </button>
        </div>

        {/* OVERLAYS */}
        {showSell && <SellSheet onClose={() => setShowSell(false)} onSuccess={showToast} />}
        {selectedListing && <DetailSheet listing={selectedListing} userLocation={userLocation} onClose={() => setSelectedListing(null)} />}
        {toast && <Toast message={toast.msg} type={toast.type} />}
      </div>
    </>
  );
}
