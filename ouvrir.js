
'use strict'
;(async()=>{
  const status=document.querySelector('#welcome small')
  function note(message){
    document.querySelector('#welcome i')?.remove()
    status.textContent=message
  }
  window.addEventListener('hashchange',()=>location.reload())
  const id=location.hash.slice(1)
  const incomplete='Ouvrez le lien complet reçu avec la présentation, y compris la partie qui suit le signe #.'
  if(!/^[A-Za-z0-9_-]{22}$/.test(id))return note(incomplete)
  if(!window.crypto?.subtle)return note('Ouvrez ce lien dans un navigateur récent en HTTPS.')
  try{
    const raw=Uint8Array.from(atob(id.replace(/-/g,'+').replace(/_/g,'/')+'=='),c=>c.charCodeAt(0))
    const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt'])
    async function read(name,progress){
      const response=await fetch('./'+name,{credentials:'omit',referrerPolicy:'no-referrer'})
      if(!response.ok)throw Error('load')
      let bytes
      if(progress&&response.body){
        const stream=response.body.getReader(),buffers=[]
        for(;;){
          const {value,done}=await stream.read()
          if(done)break
          buffers.push(value)
          progress(value.length)
        }
        bytes=new Uint8Array(await new Blob(buffers).arrayBuffer())
      }else bytes=new Uint8Array(await response.arrayBuffer())
      return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.subarray(0,12)},key,bytes.subarray(12)))
    }
    const show=JSON.parse(new TextDecoder().decode(await read('presentation.bin?v=573225ea0ebb')))
    document.title=show.title
    const style=document.createElement('style')
    style.textContent=show.css
    document.head.append(style)
    document.body.innerHTML=show.html
    window.galleryData={read,info:show.info}
    const script=document.createElement('script')
    script.textContent=show.controller
    document.body.append(script)
  }catch(e){
    note(e.name==='OperationError'?incomplete:'Chargement interrompu. Vérifiez votre connexion, puis actualisez cette page.')
  }
})()

