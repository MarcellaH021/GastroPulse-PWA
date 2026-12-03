import { useEffect, useMemo, useState } from "react";
import {
  Home, ClipboardList, Utensils, Heart, Search, Crown, MapPin,
  Plus, Pencil, Trash2, Camera, Share2, Bell, WifiOff, Sparkles,
  Clock, ShoppingBag, X, Check, ChevronRight
} from "lucide-react";

const pratosIniciais = [
  { id: 1, nome: "Nhoque ao molho rosé", categoria: "Massas", preco: 32.90, tempo: 25, foto: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=900", descricao: "Nhoque macio com molho rosé e manjericão.", destaque: true },
  { id: 2, nome: "Bowl tropical", categoria: "Saudável", preco: 27.50, tempo: 15, foto: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=900", descricao: "Uma mistura leve de folhas, frutas e grãos.", destaque: false },
  { id: 3, nome: "Panqueca de frutas", categoria: "Sobremesas", preco: 19.90, tempo: 12, foto: "https://images.unsplash.com/photo-1528207776546-365bb710ee93?w=900", descricao: "Panquecas com frutas frescas e mel.", destaque: false },
  { id: 4, nome: "Pizza artesanal", categoria: "Pizzas", preco: 39.90, tempo: 30, foto: "https://images.unsplash.com/photo-151 pizza", descricao: "Massa artesanal com queijo e tomate.", destaque: false }
].map((prato) => prato.id === 4 ? { ...prato, foto: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900" } : prato);

const ler = (chave, padrao) => {
  try { return JSON.parse(localStorage.getItem(chave)) ?? padrao; }
  catch { return padrao; }
};

export default function App() {
  const [tela, setTela] = useState(new URLSearchParams(location.search).get("tela") || "inicio");
  const [pratos, setPratos] = useState(() => ler("gp-pratos", pratosIniciais));
  const [pedidos, setPedidos] = useState(() => ler("gp-pedidos", []));
  const [favoritos, setFavoritos] = useState(() => ler("gp-favoritos", []));
  const [pro, setPro] = useState(() => ler("gp-pro", false));
  const [cupons, setCupons] = useState(() => ler("gp-cupons", 0));
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("Todos");
  const [pratoSelecionado, setPratoSelecionado] = useState(null);
  const [modalPro, setModalPro] = useState(false);
  const [formPrato, setFormPrato] = useState(null);
  const [mensagem, setMensagem] = useState("");
  const [online, setOnline] = useState(navigator.onLine);
  const [localizacao, setLocalizacao] = useState("");

  useEffect(() => { localStorage.setItem("gp-pratos", JSON.stringify(pratos)); }, [pratos]);
  useEffect(() => { localStorage.setItem("gp-pedidos", JSON.stringify(pedidos)); }, [pedidos]);
  useEffect(() => { localStorage.setItem("gp-favoritos", JSON.stringify(favoritos)); }, [favoritos]);
  useEffect(() => { localStorage.setItem("gp-pro", JSON.stringify(pro)); }, [pro]);
  useEffect(() => { localStorage.setItem("gp-cupons", JSON.stringify(cupons)); }, [cupons]);

  useEffect(() => {
    const atualizar = () => setOnline(navigator.onLine);
    window.addEventListener("online", atualizar);
    window.addEventListener("offline", atualizar);
    return () => {
      window.removeEventListener("online", atualizar);
      window.removeEventListener("offline", atualizar);
    };
  }, []);

  useEffect(() => {
    if (!mensagem) return;
    const id = setTimeout(() => setMensagem(""), 2600);
    return () => clearTimeout(id);
  }, [mensagem]);

  useEffect(() => {
    const receber = (evento) => {
      if (evento.data?.tipo === "SINCRONIZAR_PEDIDOS" && navigator.onLine) {
        setPedidos((atuais) => atuais.map((pedido) => ({ ...pedido, status: "Enviado" })));
        setMensagem("Pedidos sincronizados!");
      }
    };
    navigator.serviceWorker?.addEventListener("message", receber);
    return () => navigator.serviceWorker?.removeEventListener("message", receber);
  }, []);

  const categorias = ["Todos", ...new Set(pratos.map((p) => p.categoria))];
  const pratosFiltrados = useMemo(() => pratos.filter((p) =>
    (categoria === "Todos" || p.categoria === categoria) &&
    p.nome.toLowerCase().includes(busca.toLowerCase())
  ), [pratos, categoria, busca]);

  function navegar(novaTela) {
    if (document.startViewTransition) {
      document.startViewTransition(() => setTela(novaTela));
    } else {
      setTela(novaTela);
    }
    setPratoSelecionado(null);
    setFormPrato(null);
  }

  function vibrar() {
    if ("vibrate" in navigator) navigator.vibrate(50);
  }

  function favoritar(id) {
    setFavoritos((atuais) => atuais.includes(id) ? atuais.filter((item) => item !== id) : [...atuais, id]);
    vibrar();
  }

  async function pedir(prato) {
    const novoPedido = { id: Date.now(), nome: prato.nome, preco: prato.preco, status: online ? "Enviado" : "Aguardando conexão", data: new Date().toLocaleString("pt-BR") };
    setPedidos((atuais) => [novoPedido, ...atuais]);
    setMensagem(online ? "Pedido adicionado!" : "Pedido salvo para enviar quando voltar a internet.");
    if (!online && "serviceWorker" in navigator) {
      const registro = await navigator.serviceWorker.ready;
      if ("sync" in registro) {
        try { await registro.sync.register("enviar-pedidos"); } catch {}
      }
    }
    vibrar();
    setPratoSelecionado(null);
  }

  function resgatarCupom() {
    if (!pro && cupons >= 2) {
      setModalPro(true);
      return;
    }
    setCupons((n) => n + 1);
    vibrar();
    setMensagem("Cupom relâmpago resgatado!");
  }

  function salvarPrato(evento) {
    evento.preventDefault();
    const dados = {
      ...formPrato,
      id: formPrato.id || Date.now(),
      preco: Number(formPrato.preco),
      tempo: Number(formPrato.tempo)
    };
    setPratos((atuais) => formPrato.id ? atuais.map((p) => p.id === dados.id ? dados : p) : [dados, ...atuais]);
    setFormPrato(null);
    setMensagem("Prato salvo com sucesso!");
  }

  async function compartilhar(prato) {
    const dados = { title: prato.nome, text: `${prato.nome} por R$ ${prato.preco.toFixed(2)}`, url: location.href };
    if (navigator.share) {
      try { await navigator.share(dados); } catch {}
    } else {
      await navigator.clipboard?.writeText(`${dados.text} - ${dados.url}`);
      setMensagem("Link copiado!");
    }
  }

  function localizar() {
    if (!navigator.geolocation) return setMensagem("Geolocalização não disponível neste navegador.");
    navigator.geolocation.getCurrentPosition(
      (pos) => setLocalizacao(`${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)}`),
      () => setMensagem("Não foi possível acessar sua localização.")
    );
  }

  async function ativarNotificacao() {
    if (!("Notification" in window)) return setMensagem("Notificações não disponíveis.");
    const permissao = await Notification.requestPermission();
    if (permissao === "granted") {
      new Notification("GastroPulse", { body: "Seu pedido saiu para entrega! 💜" });
      setMensagem("Notificação de demonstração enviada!");
    } else setMensagem("Permissão de notificação não concedida.");
  }

  async function abrirCamera(evento) {
    const arquivo = evento.target.files?.[0];
    if (!arquivo) return;
    // Reduz a foto antes de salvar para deixar o app mais leve.
    const imagem = new Image();
    imagem.onload = () => {
      const canvas = document.createElement("canvas");
      const escala = Math.min(1, 900 / imagem.width);
      canvas.width = imagem.width * escala;
      canvas.height = imagem.height * escala;
      canvas.getContext("2d").drawImage(imagem, 0, 0, canvas.width, canvas.height);
      setFormPrato((atual) => ({ ...atual, foto: canvas.toDataURL("image/jpeg", 0.78) }));
    };
    imagem.src = URL.createObjectURL(arquivo);
  }

  const favoritosPratos = pratos.filter((p) => favoritos.includes(p.id));

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => navegar("inicio")} aria-label="Ir para início">
          <span className="brand-icon"><Utensils size={20} /></span>
          <span>Gastro<span className="brand-light">Pulse</span></span>
        </button>
        <div className="top-actions">
          <span className={`status ${online ? "online" : "offline"}`}>{online ? "Online" : <><WifiOff size={13}/> Offline</>}</span>
          <button className={`pro-chip ${pro ? "active" : ""}`} onClick={() => setModalPro(true)}><Crown size={15}/> {pro ? "PRO ativo" : "Pass PRO"}</button>
        </div>
      </header>

      <main className="main-content">
        {tela === "inicio" && <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow"><Sparkles size={14}/> SEU PRÓXIMO SABOR FAVORITO</span>
            <h1>Um mundo de sabores<br/><span>perto de você.</span></h1>
            <p>Descubra pratos especiais e peça sem complicação.</p>
            <button className="primary-btn" onClick={() => navegar("cardapio")}>Explorar cardápio <ChevronRight size={17}/></button>
          </div>
          <div className="hero-art"><div className="hero-circle"><img src="https://images.unsplash.com/photo-1547592180-85f173990554?w=700" alt="Prato colorido"/></div><span className="floating-note">Feito com carinho ✨</span></div>
        </section>}

        {(tela === "inicio" || tela === "cardapio") && <>
          <section className="section-heading">
            <div><span className="eyebrow">ESCOLHAS DELICIOSAS</span><h2>{tela === "inicio" ? "Em destaque" : "Nosso cardápio"}</h2></div>
            {tela === "inicio" && <button className="text-btn" onClick={() => navegar("cardapio")}>Ver tudo <ChevronRight size={16}/></button>}
          </section>
          <div className="search-box"><Search size={18}/><input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar um prato..." /></div>
          <div className="category-row">{categorias.map((cat) => <button key={cat} className={categoria === cat ? "category active" : "category"} onClick={() => setCategoria(cat)}>{cat}</button>)}</div>
          <div className="food-grid">
            {(tela === "inicio" ? pratosFiltrados.slice(0, 3) : pratosFiltrados).map((prato) => <article className="food-card" key={prato.id}>
              <button className="food-image" onClick={() => setPratoSelecionado(prato)}><img src={prato.foto} alt={prato.nome}/><span className="time-tag"><Clock size={13}/> {prato.tempo} min</span></button>
              <div className="food-info">
                <div className="food-title-row"><h3>{prato.nome}</h3><button className={`heart-btn ${favoritos.includes(prato.id) ? "liked" : ""}`} onClick={() => favoritar(prato.id)}><Heart size={18} fill={favoritos.includes(prato.id) ? "currentColor" : "none"}/></button></div>
                <p>{prato.categoria} · {prato.descricao}</p>
                <div className="food-bottom"><strong>R$ {prato.preco.toFixed(2).replace(".", ",")}</strong><button className="add-btn" onClick={() => pedir(prato)}><Plus size={16}/> Pedir</button></div>
              </div>
            </article>)}
          </div>
        </>}

        {tela === "pedidos" && <section>
          <div className="section-heading"><div><span className="eyebrow">ACOMPANHAMENTO</span><h2>Meus pedidos</h2></div><span className="count-bubble">{pedidos.length}</span></div>
          <div className="utility-row"><div className="utility-card"><ShoppingBag/><span><b>{pedidos.length} pedidos</b><small>no seu histórico</small></span></div><div className="utility-card"><Heart/><span><b>{favoritos.length} favoritos</b><small>salvos por você</small></span></div></div>
          {pedidos.length === 0 ? <div className="empty-state"><ClipboardList size={36}/><h3>Nenhum pedido ainda</h3><p>Seus pedidos vão aparecer aqui.</p><button className="primary-btn" onClick={() => navegar("cardapio")}>Ver cardápio</button></div> :
            <div className="order-list">{pedidos.map((pedido) => <article className="order-card" key={pedido.id}><div className="order-icon"><ShoppingBag/></div><div className="order-detail"><b>{pedido.nome}</b><small>{pedido.data}</small><span className={pedido.status === "Enviado" ? "order-status sent" : "order-status"}>{pedido.status}</span></div><strong>R$ {pedido.preco.toFixed(2).replace(".", ",")}</strong></article>)}</div>}
          <div className="panel-card"><div><b>Notificações de pedido</b><p>Receba um aviso de demonstração sobre a entrega.</p></div><button className="icon-action" onClick={ativarNotificacao}><Bell size={18}/></button></div>
          <div className="panel-card"><div><b>Cupons relâmpago</b><p>{pro ? "Resgates ilimitados no plano PRO." : `${Math.min(cupons, 2)} de 2 cupons usados hoje.`}</p></div><button className="secondary-btn" onClick={resgatarCupom}>Resgatar</button></div>
        </section>}

        {tela === "favoritos" && <section><div className="section-heading"><div><span className="eyebrow">SEUS PREFERIDOS</span><h2>Pratos salvos</h2></div></div>
          {favoritosPratos.length ? <div className="food-grid">{favoritosPratos.map((prato) => <article className="food-card" key={prato.id}><button className="food-image" onClick={() => setPratoSelecionado(prato)}><img src={prato.foto} alt={prato.nome}/></button><div className="food-info"><h3>{prato.nome}</h3><div className="food-bottom"><strong>R$ {prato.preco.toFixed(2).replace(".", ",")}</strong><button className="add-btn" onClick={() => pedir(prato)}>Pedir</button></div></div></article>)}</div> : <div className="empty-state"><Heart size={36}/><h3>Seus favoritos aparecem aqui</h3><p>Toque no coração de um prato para salvar.</p></div>}
        </section>}

        {tela === "admin" && <section><div className="section-heading"><div><span className="eyebrow">ÁREA ADMINISTRATIVA</span><h2>Gestão do cardápio</h2></div><button className="primary-btn" onClick={() => setFormPrato({ nome:"", categoria:"Massas", preco:"", tempo:"", foto:"", descricao:"" })}><Plus size={16}/> Novo prato</button></div>
          <div className="admin-list">{pratos.map((prato) => <article className="admin-item" key={prato.id}><img src={prato.foto} alt=""/><div><b>{prato.nome}</b><small>{prato.categoria} · R$ {prato.preco.toFixed(2)}</small></div><button className="icon-action" onClick={() => setFormPrato(prato)}><Pencil size={17}/></button><button className="icon-action danger" onClick={() => setPratos((atuais) => atuais.filter((p) => p.id !== prato.id))}><Trash2 size={17}/></button></article>)}</div>
          <div className="panel-card"><div><b>Restaurantes próximos</b><p>{localizacao || "Use sua localização para encontrar opções."}</p></div><button className="secondary-btn" onClick={localizar}><MapPin size={15}/> Localizar</button></div>
        </section>}

        <footer className="footer-note">GastroPulse · feito para deixar seu dia mais gostoso 💜</footer>
      </main>

      <nav className="bottom-nav">
        {[["inicio",Home,"Início"],["cardapio",Utensils,"Cardápio"],["pedidos",ClipboardList,"Pedidos"],["favoritos",Heart,"Favoritos"],["admin",Plus,"Gestão"]].map(([id, Icone, nome]) => <button key={id} className={tela === id ? "nav-item selected" : "nav-item"} onClick={() => navegar(id)}><Icone size={19}/><span>{nome}</span></button>)}
      </nav>

      {pratoSelecionado && <div className="modal-backdrop" onClick={() => setPratoSelecionado(null)}><div className="detail-modal" onClick={(e) => e.stopPropagation()}><button className="close-btn" onClick={() => setPratoSelecionado(null)}><X/></button><img className="detail-photo" src={pratoSelecionado.foto} alt={pratoSelecionado.nome}/><div className="detail-content"><span className="eyebrow">{pratoSelecionado.categoria}</span><h2>{pratoSelecionado.nome}</h2><p>{pratoSelecionado.descricao}</p><div className="nutrition-area">{pro ? <p><b>Informações nutricionais:</b> dados demonstrativos · Consulte os ingredientes e alérgenos com o estabelecimento.</p> : <button className="locked-info" onClick={() => setModalPro(true)}><span>Informações nutricionais e alérgenos</span><span>🔒 Desbloquear PRO</span></button>}</div><div className="detail-actions"><strong>R$ {pratoSelecionado.preco.toFixed(2).replace(".", ",")}</strong><button className="icon-action" onClick={() => compartilhar(pratoSelecionado)}><Share2/></button><button className="primary-btn" onClick={() => pedir(pratoSelecionado)}>Fazer pedido</button></div></div></div></div>}

      {formPrato && <div className="modal-backdrop" onClick={() => setFormPrato(null)}><form className="form-modal" onSubmit={salvarPrato} onClick={(e) => e.stopPropagation()}><div className="modal-title"><div><span className="eyebrow">CARDÁPIO</span><h2>{formPrato.id ? "Editar prato" : "Novo prato"}</h2></div><button type="button" className="close-btn" onClick={() => setFormPrato(null)}><X/></button></div>
        <label>Nome do prato<input required value={formPrato.nome} onChange={(e) => setFormPrato({...formPrato, nome:e.target.value})}/></label>
        <label>Categoria<input required value={formPrato.categoria} onChange={(e) => setFormPrato({...formPrato, categoria:e.target.value})}/></label>
        <div className="form-two"><label>Preço (R$)<input required type="number" min="0" step="0.01" value={formPrato.preco} onChange={(e) => setFormPrato({...formPrato, preco:e.target.value})}/></label><label>Preparo (min)<input required type="number" min="1" value={formPrato.tempo} onChange={(e) => setFormPrato({...formPrato, tempo:e.target.value})}/></label></div>
        <label>Descrição<textarea value={formPrato.descricao} onChange={(e) => setFormPrato({...formPrato, descricao:e.target.value})}/></label>
        <label>Foto (URL)<input value={formPrato.foto?.startsWith("data:") ? "" : formPrato.foto} onChange={(e) => setFormPrato({...formPrato, foto:e.target.value})} placeholder="https://..."/></label>
        <label className="upload-label"><Camera size={17}/> Tirar foto ou escolher da galeria<input type="file" accept="image/*" capture="environment" onChange={abrirCamera}/></label>
        {formPrato.foto && <img className="preview-photo" src={formPrato.foto} alt="Prévia do prato"/>}
        <button className="primary-btn full-btn" type="submit"><Check size={17}/> Salvar prato</button>
      </form></div>}

      {modalPro && <div className="modal-backdrop" onClick={() => setModalPro(false)}><div className="pro-modal" onClick={(e) => e.stopPropagation()}><button className="close-btn" onClick={() => setModalPro(false)}><X/></button><div className="pro-symbol"><Crown size={28}/></div><span className="eyebrow">GASTROPULSE PASS</span><h2>Mais sabor, mais vantagens.</h2><p>O plano PRO libera recursos extras nesta demonstração.</p><ul><li><Check/> Informações nutricionais e alérgenos</li><li><Check/> Cupons relâmpago ilimitados</li><li><Check/> Prioridade ilustrativa nos pedidos</li><li><Check/> Zoom detalhado dos pratos</li></ul><button className="primary-btn full-btn" onClick={() => {setPro(true); setModalPro(false); setMensagem("Plano PRO ativado para demonstração!");}}>Ativar PRO de demonstração</button><small>Esta ativação é apenas local e não realiza cobrança.</small></div></div>}

      {mensagem && <div className="toast">{mensagem}</div>}
    </div>
  );
}
