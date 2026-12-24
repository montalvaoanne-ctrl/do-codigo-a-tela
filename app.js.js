// ====== CONFIGURAÇÃO ======
const SENHA = "trocar123"; // MUDE AQUI a senha dos professores

const MODELOS = {
  html: `<!DOCTYPE html>
<html lang="pt-br">
  <head>
    <meta charset="UTF-8">
    <title>Meu Site</title>
  </head>
  <body>
    <h1>Olá, mundo!</h1>
  </body>
</html>`,
  css: `body {\n  background: #222;\n  color: white;\n}\nh1 {\n  color: orange;\n}`,
  imagens: `<img src="foto.jpg" alt="Descrição da imagem" width="300">`,
  js: `<button onclick="alert('Oi!')">Clique</button>`
};
const NOMES = {html:"HTML", css:"CSS", imagens:"IMAGENS", js:"JAVASCRIPT"};

// Base editável: usa o que os professores salvaram, se existir
function getBase(t){ return localStorage.getItem("base_"+t) || MODELOS[t]; }

// ====== PÁGINA INICIAL ======
if (document.getElementById("coracao")) {
  const modal = document.getElementById("modal");
  const painel = document.getElementById("painel");
  const sel = document.getElementById("selTema");
  const txt = document.getElementById("baseTexto");

  document.getElementById("coracao").onclick = () => { modal.hidden = false; };
  document.getElementById("fechar").onclick = () => { modal.hidden = true; };
  document.getElementById("entrar").onclick = () => {
    if (document.getElementById("senha").value === SENHA) {
      modal.hidden = true; painel.hidden = false; txt.value = getBase(sel.value);
    } else document.getElementById("erroSenha").textContent = "Senha incorreta.";
  };
  sel.onchange = () => { txt.value = getBase(sel.value); };
  document.getElementById("salvarBase").onclick = () => {
    localStorage.setItem("base_"+sel.value, txt.value); alert("Código base salvo!");
  };
  document.getElementById("fecharPainel").onclick = () => { painel.hidden = true; };

  // Fantasma conversa
  const frases = ["Vamos programar? 💙","Copie e personalize!","Você consegue!","Bora testar?"];
  let i = 0;
  setInterval(()=>{ i=(i+1)%frases.length; document.getElementById("balao").textContent = frases[i]; }, 3500);
}

// ====== PÁGINA DO EDITOR ======
if (document.getElementById("editor")) {
  const t = new URLSearchParams(location.search).get("t") || "html";
  const base = getBase(t);
  const ed = document.getElementById("editor");
  const previa = document.getElementById("previa");
  const painelEd = ed.closest(".painel");
  const fant = document.getElementById("fantasmaErro");
  let erros = 0;

  document.getElementById("caminho").textContent = "BIBLIOTECA / " + NOMES[t] + " / MODELO 01";
  document.getElementById("base").textContent = base;
  ed.value = localStorage.getItem("aluno_"+t) || "";

  // Compara cada linha digitada com o código base
  function normaliza(s){ return s.replace(/\s+/g," ").trim(); }
  function confere() {
    const linhasBase = base.split("\n").map(normaliza).filter(Boolean);
    const linhasAluno = ed.value.split("\n").map(normaliza).filter(Boolean);
    let errou = false;
    linhasAluno.forEach((l,i)=>{ if (l !== linhasBase[i]) errou = true; });
    painelEd.classList.toggle("errado", errou);
    const st = document.getElementById("status");
    if (errou) { erros++; st.textContent="● Há um erro"; st.className="erro"; }
    else { erros = 0; st.textContent="● Pronto para editar"; st.className="ok"; }
    fant.hidden = !(errou && erros >= 5); // fantasma aparece se continuar errando
  }

  function atualizaPrevia() {
    let codigo = ed.value;
    if (t === "css") codigo = "<style>"+codigo+"</style><h1>Título de teste</h1><p>Parágrafo de teste</p>";
    previa.srcdoc = codigo;
  }

  ed.addEventListener("input", () => { confere(); atualizaPrevia(); });
  atualizaPrevia();

  document.getElementById("copiar").onclick = () => navigator.clipboard.writeText(base);
  document.getElementById("limpar").onclick = () => { ed.value=""; confere(); atualizaPrevia(); };
  document.getElementById("restaurar").onclick = () => { ed.value = base; confere(); atualizaPrevia(); };
  document.getElementById("salvar").onclick = () => {
    localStorage.setItem("aluno_"+t, ed.value);
    // também baixa um arquivo para o aluno levar
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ed.value],{type:"text/plain"}));
    a.download = "meu-codigo-"+t+(t==="css"?".css":".html");
    a.click();
  };
  document.getElementById("ver").onclick = () => {
    const w = window.open(); w.document.write(previa.srcdoc); w.document.close();
  };
}
