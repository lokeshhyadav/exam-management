# Exam Seating Plan & Performa Generator (RSMSSB, RPSC, Board Exams)

An automated Exam Seating Arrangement & Performa 10[1] Generator web application designed for competitive and board examinations (Rajasthan Staff Selection Board / RSSB / RSMSSB, RPSC, CBSE, and custom universities/schools).

---

## 🚀 Key Features

1. **Board Selection Screen**:
   - **1. RPSC** (Rajasthan Public Service Commission)
   - **2. RSSB** (Rajasthan Staff Selection Board / RSMSSB)
   - **3. ANY OTHER** (Custom organization/board name)

2. **Project Management**:
   - **Create New Project**: Input project name and immediately enter the workspace.
   - **Completed Projects Archive**: View all saved exams, re-open them, or export direct DOCX/PDF.
   - **Data Backup & Restore**: Export all projects as a JSON backup and restore anytime.

3. **Workspace Branches**:
   - **Sitting Plan (Room-wise Performa 10[1])**:
     - *Step 1*: Exam Name, Center Name, Date, Shift, Center Code, Time, Prapatra No.
     - *Step 2*: Starting Roll No, Ending Roll No, Room numbers for **6×4 plan** (24 seats) and **12×2 plan** (24 seats).
     - *Step 3*: Visual preview with:
       - **"Ask for Room No" Selector**: Select any specific room (e.g., Room 02, Room 10) to view only that room or all rooms at once.
       - **Student Roll No Search**: Candidate types roll number to immediately find their Room No and Floor.
       - **Download as DOCX (.docx)**: Generates genuine Microsoft Word documents.
       - **Download as PDF (.pdf) / Print**: High-resolution print engine matching official A4 layouts.
   - **Master Sitting Plan (Notice Board List)**:
     - Master table with Room No, Roll No Range, Total Candidates, and Floor.
     - Dynamic Floor selector (`Ground Floor`, `First Floor`, `Second Floor`, `+ Add Floor`).
   - **Desk & Bench Stickers (Slips)**:
     - 24 printable desk slips per room to cut and paste onto candidate benches.

4. **Visual Customizer (Size & Placement)**:
   - Live font size adjustment for Header, Table roll numbers, and Signatures (`A-` / `A+` or sliders).
   - Layout mode: **2 Performas per A4 page** or **1 Performa per A4 page**.
   - Roll number filling order: **Column-wise** (standard RSMSSB 101-106) vs **Row-wise**.
   - **Click-to-Edit (WYSIWYG)**: Click any text directly on the preview to make instant adjustments before printing.

---

## 💻 How to Run Locally

### Method 1: Instant Browser Launch (Zero Installation)
Simply double-click `index.html` in your file explorer, or right-click and choose **Open with Google Chrome / Microsoft Edge / Firefox**.

### Method 2: Local Python Web Server
Open PowerShell in this folder and run:
```powershell
py -m http.server 8000
```
Then open your browser at:
```
http://localhost:8000
```

---

## 🌐 How to Host Online for Free (Website Deployment)

You can host this website online in less than 1 minute with zero hosting costs:

### Option A: Netlify Drop (Easiest & Fastest - 30 Seconds)
1. Go to [https://app.netlify.com/drop](https://app.netlify.com/drop).
2. Drag and drop this entire `exam-sitting-plan` folder into the drop area.
3. Done! Netlify will immediately give you a live website URL (e.g., `https://your-exam-sitting-plan.netlify.app`) that you can share with anyone.

### Option B: GitHub Pages (Permanent & Free)
1. Create a free repository on [GitHub](https://github.com).
2. Upload all files from this directory.
3. In your repository, go to **Settings &rarr; Pages**.
4. Under **Branch**, select `main` (or `master`) and click **Save**.
5. Your website will be live at `https://<your-username>.github.io/<repo-name>`.

### Option C: Vercel
1. Install Vercel or import your repository on [vercel.com](https://vercel.com).
2. Click **Deploy**.
