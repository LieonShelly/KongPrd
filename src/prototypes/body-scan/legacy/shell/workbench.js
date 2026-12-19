
(() => {
  const panel = document.querySelector("#film-workbench");
  const deck = document.querySelector(".entry-arc");
  if(fullFeatureDemo && deck.querySelector("[data-designer-card]"))return;
  const cards = [...deck.querySelectorAll(".sample")];
  const get = id => document.getElementById("wb-" + id);
  const fieldNames = ["color","font","size","weight","spacing","leading","align"];
  const fonts = {
    original:'TaipeiSansFull,"PingFang SC",sans-serif',
    "noto-sans":'"Noto Sans SC","PingFang SC",sans-serif',
    "noto-serif":'"Noto Serif SC","Songti SC",serif',
    xiaowei:'"ZCOOL XiaoWei","Songti SC",serif',
    mashan:'"Ma Shan Zheng","Songti SC",serif',
    inter:'Inter,"Noto Sans SC","PingFang SC",sans-serif'
  };
  const materialDefaults = {width:54,height:220,grain:18,spread:66,groupX:0,groupY:0};
  const tintInputs = [...panel.querySelectorAll("[data-film]")];
  const palette = [
    {base:"#a391ab",bridge:"#c37383",mid:"#c494bb",light:"#eadce6",ink:"#332039"},
    {base:"#708894",bridge:"#548f91",mid:"#7ebbb4",light:"#bdd3c0",ink:"#21383e"},
    {base:"#192b4a",bridge:"#33748b",mid:"#a1bbc5",light:"#e0e8ef",ink:"#202e44"}
  ];
  const defaults = {
    background:"#050607",
    cards:cards.map((card,index) => ({
      ...palette[index],
      ...materialDefaults,
      lines:[...card.querySelectorAll("span")].map((span,line) => ({
        text:line === 2 ? span.textContent.replace("，","，\n") : span.textContent,
        color:line === 2 ? palette[index].ink : "#f2f2f2",
        size:[22,11,11][line],weight:500,x:0,y:0,font:"original",
        spacing:[1,.25,.15][line],leading:[1.25,1.25,1.58][line],
        align:"center"
      }))
    }))
  };
  const key = "nylos-film-workbench-v4";
  let settings = structuredClone(defaults);
  try {
    const saved = localStorage.getItem(key);
    const stored = JSON.parse(saved || localStorage.getItem("nylos-film-workbench-v3") || localStorage.getItem("nylos-film-workbench-v2") || localStorage.getItem("nylos-film-workbench-v1"));
    if (stored?.cards?.length === cards.length && stored.cards.every(card => card.lines?.length === 3)) {
      settings = stored;
      if (!saved) {
        settings.cards = settings.cards.map((card,index) => ({
          ...card,...defaults.cards[index],
          lines:defaults.cards[index].lines.map((line,i) => ({
            ...line,
            text:i === 2 && !card.lines[i].text.includes("\n")
              ? card.lines[i].text.replace("，","，\n") : card.lines[i].text
          }))
        }));
        localStorage.setItem(key,JSON.stringify(settings));
      }
    }
  } catch {}
  let demoSnapshot;
  if (fullFeatureDemo && location.hash.length > 1) {
    try {
      const snapshot = JSON.parse(decodeURIComponent(location.hash.slice(1)));
      if (snapshot?.cards?.length === cards.length && snapshot.cards.every(card => card?.lines?.length === 3)) {
        settings = snapshot;
        demoSnapshot = snapshot;
      }
    } catch {}
  }
  function normalizeCard(card,index) {
    const original = defaults.cards[index];
    return {...original,...card,lines:original.lines.map((line,lineIndex) => {
      const merged = {...line,...card?.lines?.[lineIndex]};
      if (index === 1 && !merged.text?.trim()) merged.text = line.text;
      return merged;
    })};
  }
  settings.cards = settings.cards.map(normalizeCard);
  const savedKey = "nylos-film-workbench-saved-cards-v1";
  let savedCards = {};
  try { savedCards = JSON.parse(localStorage.getItem(savedKey)) || {}; } catch {}
  const cardIndex = () => Number(get("card").value);
  const currentCard = () => settings.cards[cardIndex()];
  const currentLine = () => currentCard().lines[Number(get("line").value)];

  function applyType(element,data) {
    Object.assign(element.style,{
      color:data.color,fontFamily:fonts[data.font] || fonts.original,
      fontSize:data.size+"px",fontWeight:data.weight,
      letterSpacing:data.spacing+"px",lineHeight:data.leading,textAlign:data.align
    });
  }

  function applyGeometry(element,data) {
    element.style.setProperty("--film-width",data.width+"%");
    element.style.setProperty("--film-height",data.height+"px");
  }

  function render() {
    stage.style.setProperty("--workbench-sky",settings.background);
    if (current === "home") draw();
    settings.cards.forEach((settingsCard,index) => {
      const card = cards[index];
      const tones = palette[index];
      if (index === 1) {
        card.style.backgroundImage = "linear-gradient(176deg,var(--film-base) 5%,var(--film-bridge) 36%,var(--film-mid) 64%,var(--film-light) 94%)";
      }
      card.style.setProperty("--film-description-ink",tones.ink);
      card.style.setProperty("--film-grain",settingsCard.grain / 100);
      card.style.setProperty("--film-spread",settingsCard.spread+"%");
      card.style.setProperty("--film-spread-mid",(settingsCard.spread+8)+"%");
      ["base","bridge","mid","light"].forEach(tone => card.style.setProperty("--film-" + tone,tones[tone]));
      [...card.querySelectorAll("span")].forEach((span,line) => {
        const data = settingsCard.lines[line];
        span.textContent = data.text;
        applyType(span,line === 2 ? {...data,size:11,leading:1.5,align:"center",weight:500,spacing:.15} : data);
        if (line === 2) {
          span.style.fontSize = "14px";
          span.style.color = tones.ink;
        } else {
          span.style.fontSize = line === 0 ? "24px" : "13px";
          if (line === 0) span.style.fontWeight = "700";
          span.style.color = "#f5f3f6";
          span.style.textAlign = "center";
        }
      });
    });
    renderEditor();
  }

  function syncControls() {
    get("background").value = settings.background;
    tintInputs.forEach(input => input.value = currentCard()[input.dataset.film]);
    get("text").value = currentLine().text;
    get("restore-card").disabled = !savedCards[cardIndex()];
    fieldNames.forEach(field => get(field).value = currentLine()[field]);
  }

  function save() {
    render();
    try { localStorage.setItem(key,JSON.stringify(settings)); } catch {}
  }

  get("card").addEventListener("change",() => {
    deck.dispatchEvent(new CustomEvent("workbench-card",{detail:Number(get("card").value)}));
    syncControls();
    renderEditor();
  });
  deck.addEventListener("workbench-picked",event => {
    get("card").value = String(event.detail);
    syncControls();
  });
  get("line").addEventListener("change",() => selectLine(Number(get("line").value)));
  get("background").addEventListener("input",event => {settings.background=event.target.value;save()});
  get("autoplay").addEventListener("change",event => {
    deck.dispatchEvent(new CustomEvent("workbench-autoplay",{detail:event.target.checked}));
  });
  tintInputs.forEach(input => input.addEventListener("input",() => {
    if (input.type === "number" && (!input.value || !input.validity.valid)) return;
    currentCard()[input.dataset.film] = input.type === "number" ? input.valueAsNumber : input.value;
    save();
  }));
  get("text").addEventListener("input",event => {currentLine().text=event.target.value;save()});
  fieldNames.forEach(field => get(field).addEventListener("input",event => {
    const input = event.target;
    if (input.type === "number" && (!input.value || !input.validity.valid)) return;
    currentLine()[field] = input.type === "number" ? input.valueAsNumber : input.value;
    save();
  }));
  get("apply-all").addEventListener("click",() => {
    const select = get("apply-field");
    const fields = select.value === "group-position" ? ["groupX","groupY"] : [select.value];
    const source = currentCard();
    settings.cards.forEach(card => fields.forEach(field => {card[field] = source[field]}));
    save();
    get("status").textContent = "已将"+select.selectedOptions[0].textContent+"应用到三张卡";
  });
  get("save-card").addEventListener("click",() => {
    savedCards[cardIndex()] = structuredClone(currentCard());
    let status = "已保存当前卡设置";
    try { localStorage.setItem(savedKey,JSON.stringify(savedCards)); }
    catch { status = "当前卡设置已暂存于本次打开的工作台"; }
    syncControls();
    get("status").textContent = status;
  });
  function replaceCurrentCard(card,message) {
    settings.cards[cardIndex()] = normalizeCard(structuredClone(card),cardIndex());
    syncControls();
    save();
    get("status").textContent = message;
  }
  get("restore-card").addEventListener("click",() => {
    replaceCurrentCard(savedCards[cardIndex()],"已恢复当前卡的已保存设置");
  });
  get("default-card").addEventListener("click",() => {
    replaceCurrentCard(defaults.cards[cardIndex()],"已重置当前卡");
  });
  get("reset").addEventListener("click",() => {
    settings=structuredClone(defaults);
    syncControls();
    save();
    get("status").textContent = "已恢复默认样式";
  });
  get("full-demo").addEventListener("click",() => {
    const url = new URL(location.href);
    url.searchParams.set("mode","full-demo");
    const snapshot = {...settings,selectedCard:cardIndex(),autoplay:get("autoplay").checked};
    url.hash = encodeURIComponent(JSON.stringify(snapshot));
    window.open(url.href,"_blank","noopener");
  });
  get("preview").addEventListener("click",() => {
    const url = new URL("./NYLOS_iPhone16Pro_弧形卡片_单页演示.html",location.href);
    const snapshot = {...settings,selectedCard:cardIndex(),autoplay:get("autoplay").checked};
    url.hash = encodeURIComponent(JSON.stringify(snapshot));
    window.open(url.href,"_blank","noopener");
  });
  get("copy").addEventListener("click",async () => {
    const data=JSON.stringify(settings,null,2);
    try {
      await navigator.clipboard.writeText(data);
      get("status").textContent="已复制样式 JSON";
    } catch {
      const output=document.createElement("textarea");
      output.value=data;
      output.setAttribute("aria-label","样式 JSON");
      get("status").replaceChildren(output);
      output.select();
    }
  });
  const editor = document.createElement("div");
  editor.className = "entry-editor";
  editor.hidden = true;
  editor.setAttribute("role","group");
  editor.setAttribute("aria-label","卡片文字编辑");
  deck.append(editor);

  const lineLabels = ["主标题","第二行","解释文字"];
  const clamp = (value,min,max) => Math.max(min,Math.min(max,value));
  let activeInput = null;

  function finishTyping() {
    if (!activeInput) return;
    const {row,text,input} = activeInput;
    activeInput = null;
    input.hidden = true;
    text.hidden = false;
    row.removeAttribute("data-typing");
    renderEditor();
  }

  function startTyping(index) {
    finishTyping();
    selectLine(index);
    const item = editorRows[index];
    activeInput = item;
    item.input.value = currentCard().lines[index].text;
    item.text.hidden = true;
    item.input.hidden = false;
    item.row.setAttribute("data-typing","");
    renderEditor();
    item.input.focus();
  }

  const editorRows = lineLabels.map((label,index) => {
    const row = document.createElement("div");
    row.className = "entry-editor-row";
    row.tabIndex = 0;
    row.setAttribute("role","group");
    row.setAttribute("aria-label",label);
    const text = document.createElement("span");
    text.className = "entry-editor-text";
    const input = document.createElement("textarea");
    input.className = "entry-editor-input";
    input.setAttribute("aria-label",label);
    input.rows = 1;
    input.hidden = true;
    const handle = document.createElement("button");
    handle.className = "entry-editor-handle";
    handle.type = "button";
    handle.textContent = "↘";
    handle.setAttribute("aria-label","拖动调整"+label+"字号");
    row.append(text,input,handle);
    editor.append(row);

    row.addEventListener("focus",() => selectLine(index));
    row.addEventListener("dblclick",event => {
      if (event.target !== input && event.target !== handle) startTyping(index);
    });
    input.addEventListener("input",() => {
      currentCard().lines[index].text = input.value;
      get("text").value = input.value;
      save();
    });
    input.addEventListener("blur",finishTyping);

    function move(x,y) {
      const card = currentCard();
      const line = card.lines[index];
      const top = editor.clientHeight * [.23,.42,.64][index];
      const widthLimit = Math.min(17,Math.round(editor.clientWidth*.1));
      const heightLimit = Math.max(0,editor.clientHeight-row.offsetHeight);
      line.x = Math.round(clamp(x,-widthLimit-card.groupX,widthLimit-card.groupX));
      line.y = Math.round(clamp(y,-top-card.groupY,heightLimit-top-card.groupY));
      save();
    }

    let drag;
    row.addEventListener("pointerdown",event => {
      if (event.button !== 0 || !event.isPrimary || event.target === input) return;
      finishTyping();
      selectLine(index);
      const line = currentCard().lines[index];
      row.setPointerCapture(event.pointerId);
      drag = {id:event.pointerId,x:event.clientX,y:event.clientY,left:line.x,top:line.y,size:line.size,resize:event.target===handle};
    });
    row.addEventListener("pointermove",event => {
      if (event.pointerId !== drag?.id) return;
      const dx = (event.clientX-drag.x)/1.12;
      const dy = (event.clientY-drag.y)/1.12;
      if (drag.resize) {
        const size = clamp(Math.round(drag.size+(dx+dy)*.14),10,32);
        currentCard().lines[index].size = size;
        get("size").value = size;
        save();
      } else move(drag.left+dx,drag.top+dy);
    });
    row.addEventListener("lostpointercapture",() => {drag=undefined});
    row.addEventListener("keydown",event => {
      if (event.target === input) {
        if (event.key === "Escape") {
          event.stopPropagation();
          finishTyping();
          row.focus();
        }
        return;
      }
      if (event.key === "Enter" && event.target !== handle) {
        event.preventDefault();
        startTyping(index);
        return;
      }
      if (!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      const line = currentCard().lines[index];
      const step = event.shiftKey ? 5 : 1;
      const x = Number(event.key === "ArrowRight") - Number(event.key === "ArrowLeft");
      const y = Number(event.key === "ArrowDown") - Number(event.key === "ArrowUp");
      move(line.x+x*step,line.y+y*step);
    });
    return {row,text,input};
  });
  const groupHandle = document.createElement("button");
  groupHandle.type = "button";
  groupHandle.className = "entry-group-handle";
  groupHandle.textContent = "⠿ 整组文字";
  groupHandle.setAttribute("aria-label","拖动整组文字");
  editor.append(groupHandle);

  const groupLimits = () => ({x:Math.min(25,Math.round(editor.clientWidth*.12)),y:Math.round(editor.clientHeight*.23)});
  function moveGroup(x,y) {
    const limit = groupLimits();
    const card = currentCard();
    card.groupX = Math.round(Math.max(-limit.x,Math.min(limit.x,x)));
    card.groupY = Math.round(Math.max(-limit.y,Math.min(limit.y,y)));
    save();
  }
  let groupDrag;
  groupHandle.addEventListener("pointerdown",event => {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    groupHandle.setPointerCapture(event.pointerId);
    const card = currentCard();
    groupDrag = {id:event.pointerId,x:event.clientX,y:event.clientY,left:card.groupX,top:card.groupY};
  });
  groupHandle.addEventListener("pointermove",event => {
    if (event.pointerId !== groupDrag?.id) return;
    moveGroup(groupDrag.left+(event.clientX-groupDrag.x)/1.12,groupDrag.top+(event.clientY-groupDrag.y)/1.12);
  });
  groupHandle.addEventListener("lostpointercapture",() => {groupDrag=undefined});
  groupHandle.addEventListener("keydown",event => {
    if (!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    const card = currentCard();
    const step = event.shiftKey ? 5 : 1;
    const x = Number(event.key === "ArrowRight") - Number(event.key === "ArrowLeft");
    const y = Number(event.key === "ArrowDown") - Number(event.key === "ArrowUp");
    moveGroup(card.groupX+x*step,card.groupY+y*step);
  });
  get("reset-group").addEventListener("click",() => moveGroup(0,0));

  function selectLine(index) {
    get("line").value = String(index);
    syncControls();
    editorRows.forEach(({row},rowIndex) => row.toggleAttribute("data-active",index === rowIndex));
  }

  function renderEditor() {
    if (editor.hidden) return;
    const selected = cardIndex();
    const cardSettings = currentCard();
    applyGeometry(editor,cardSettings);
    editor.style.setProperty("--entry-group-x",cardSettings.groupX+"px");
    editor.style.setProperty("--entry-group-y",cardSettings.groupY+"px");
    cards.forEach((card,index) => card.toggleAttribute("data-edit-source",selected === index));
    editorRows.forEach(({row,text,input},index) => {
      const line = currentCard().lines[index];
      if (text.textContent !== line.text) text.textContent = line.text;
      applyType(text,line);
      applyType(input,line);
      if (!input.hidden) {
        input.style.height = "0px";
        input.style.height = input.scrollHeight+"px";
      }
      row.style.setProperty("--entry-x",(cardSettings.groupX+line.x)+"px");
      row.style.setProperty("--entry-y",(cardSettings.groupY+line.y)+"px");
    });
  }

  function toggleEditor(editing) {
    if (!editing) finishTyping();
    editor.hidden = !editing;
    get("edit").setAttribute("aria-pressed",String(editing));
    get("edit-tip").hidden = !editing;
    get("center").disabled = !editing;
    get("type-line").disabled = !editing;
    get("reset-group").disabled = !editing;
    if (editing) {
      if (current !== "home") routeApp("home");
      deck.setAttribute("data-editing","");
      deck.dispatchEvent(new CustomEvent("workbench-card",{detail:Number(get("card").value)}));
      selectLine(Number(get("line").value));
      renderEditor();
    } else {
      deck.removeAttribute("data-editing");
      cards.forEach(card => card.removeAttribute("data-edit-source"));
      deck.dispatchEvent(new Event("workbench-edit-end"));
    }
  }

  get("edit").addEventListener("click",() => toggleEditor(editor.hidden));
  get("type-line").addEventListener("click",() => startTyping(Number(get("line").value)));
  get("center").addEventListener("click",() => {
    Object.assign(currentLine(),{align:"center",x:-currentCard().groupX});
    syncControls();
    save();
  });
  editor.addEventListener("keydown",event => {
    if (event.key === "Escape") {
      toggleEditor(false);
      get("edit").focus();
    }
    event.stopPropagation();
  });
  syncControls();
  render();
  if (fullFeatureDemo) {
    deck.dispatchEvent(new CustomEvent("workbench-demo-start",{
      detail:{index:demoSnapshot?.selectedCard,autoplay:demoSnapshot?.autoplay !== false}
    }));
  } else toggleEditor(true);
})();
