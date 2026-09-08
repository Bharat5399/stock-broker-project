# Zerodha Clone - Frontend

Ye React.js se bana hua Zerodha website ka clone hai (sirf frontend, static UI). 
Isme Home, About, Products, Pricing, Support aur Signup pages hai.

## Setup steps (VS Code me)

1. Is `zerodha-frontend` folder ko VS Code me open karo:
   `File -> Open Folder -> zerodha-frontend`

2. VS Code ka built-in Terminal kholo (`Ctrl + ~` ya `Terminal -> New Terminal`)

3. Sabse pehle dependencies install karo:
   ```
   npm install
   ```

4. Project ko run karo:
   ```
   npm start
   ```

5. Browser me automatically `http://localhost:3000` khul jayega. Agar nahi khula 
   to manually browser me ye link daal do.

## Notes

- Isme Node.js install hona chahiye (v16 ya usse upar). Check karne ke liye:
  ```
  node -v
  npm -v
  ```
  Agar install nahi hai, to https://nodejs.org se LTS version install kar lo.

- Site ki images abhi placeholder hai (`public/media/images` folder me). Real 
  Zerodha jaisi images/logo daalne ke liye bas usi naam ki file replace kar do, 
  code me kuch change karne ki zaroorat nahi.

- Pages: `/`, `/about`, `/product`, `/pricing`, `/support`, `/signup`

## Build for production

```
npm run build
```
Isse `build` folder banega jo kisi bhi static hosting (Netlify, Vercel, GitHub Pages) 
pe deploy ho sakta hai.
