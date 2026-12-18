/* Leave blank to use the original code painting. For the next round, put base64 PNG/JPEG
   data URLs in these two string fields and run python build.py. Main opening 7.36 x 3.945 m. */
const nextArt={filmA:'',filmB:''},imagesT01={}
async function loadPosters(){
 for(let [key,src] of Object.entries(nextArt)){
  if(!src.startsWith('data:image/'))continue
  let a=new Image();a.src=src;await a.decode();imagesT01[key]=a
 }
}
