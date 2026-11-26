export const jevPageHtml = String.raw`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>JEV questions</title>
  <style>
    :root {
      --bg: #f3efe6;
      --ink: #1c1915;
      --muted: #615b52;
      --line: #e3dacb;
      --card: #fffdf8;
      --accent: #0c6b52;
      --accent-ink: #f3fff8;
      --warn: #8d2c2c;
      --track: #ebe3d4;
      --shadow: 0 16px 40px rgba(60, 42, 16, 0.06);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      color: var(--ink);
      background:
        radial-gradient(900px 420px at 100% -10%, #efe4cf 0%, transparent 60%),
        var(--bg);
      font: 16px/1.45 "Segoe UI", "Helvetica Neue", sans-serif;
    }
    header, main { width: min(1120px, calc(100% - 32px)); margin: 0 auto; }
    header {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      align-items: end;
      padding: 28px 0 18px;
    }
    .eyebrow {
      margin: 0 0 4px;
      color: var(--accent);
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
    }
    h1, h2 { font-family: Georgia, "Iowan Old Style", serif; font-weight: 600; }
    h1 { margin: 0; font-size: 36px; letter-spacing: -0.03em; }
    h2 { margin: 0; font-size: 20px; }
    .model {
      border: 1px solid var(--line);
      background: var(--card);
      border-radius: 999px;
      padding: 6px 12px;
      font-size: 13px;
      color: var(--muted);
    }
    main {
      display: grid;
      gap: 22px;
      padding-bottom: 48px;
    }
    @media (min-width: 980px) {
      main { grid-template-columns: 1.2fr 0.8fr; align-items: start; }
      #results { position: sticky; top: 16px; }
    }
    form, #results, .q-card, .image-card {
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 18px;
      box-shadow: var(--shadow);
    }
    form { padding: 18px; display: grid; gap: 22px; }
    section { display: grid; gap: 10px; }
    .section-head, .row { display: flex; justify-content: space-between; gap: 12px; align-items: center; }
    label, .hint { color: var(--muted); font-size: 13px; }
    textarea, input[type="text"], select {
      width: 100%;
      border: 1px solid var(--line);
      background: #fff;
      color: var(--ink);
      border-radius: 12px;
      padding: 10px 12px;
      font: inherit;
    }
    textarea { min-height: 96px; resize: vertical; }
    textarea:focus, input:focus, select:focus {
      outline: 2px solid rgba(12, 107, 82, 0.35);
      border-color: var(--accent);
    }
    #drop {
      border: 1.5px dashed #c9beab;
      border-radius: 16px;
      padding: 18px;
      text-align: center;
      background: #fbf8f2;
      cursor: pointer;
    }
    #drop.hot { border-color: var(--accent); background: #f3faf6; }
    #drop strong { display: block; margin-bottom: 4px; }
    #images, #questions { display: grid; gap: 10px; }
    .image-card, .q-card { padding: 12px; box-shadow: none; }
    .image-card { display: grid; grid-template-columns: 84px 1fr auto; gap: 12px; align-items: center; }
    .image-card img { width: 84px; height: 84px; object-fit: cover; border-radius: 10px; background: var(--track); }
    .q-grid { display: grid; gap: 8px; grid-template-columns: 1fr 160px; }
    .options { display: grid; gap: 8px; }
    .opt { display: grid; grid-template-columns: 1fr 1.4fr auto; gap: 8px; align-items: center; }
    .opt.levels { grid-template-columns: 1fr auto; }
    button, .file-btn {
      border: 0;
      border-radius: 999px;
      padding: 8px 14px;
      font: inherit;
      cursor: pointer;
    }
    button.primary, #ask {
      background: var(--accent);
      color: var(--accent-ink);
      padding: 12px 18px;
      font-weight: 650;
    }
    button.ghost, button.link {
      background: transparent;
      color: var(--ink);
      border: 1px solid var(--line);
    }
    button.link { border: 0; color: var(--muted); padding: 6px 8px; }
    button:disabled { opacity: 0.6; cursor: wait; }
    #ask { justify-self: start; }
    .error { color: var(--warn); margin: 0; white-space: pre-wrap; }
    #results { padding: 18px; display: grid; gap: 14px; }
    .empty { color: var(--muted); margin: 0; }
    .answer { display: grid; gap: 8px; padding-top: 8px; border-top: 1px solid var(--line); }
    .answer h3 { margin: 0; font-size: 16px; }
    .kicker { margin: 0; color: var(--muted); font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; }
    .big { margin: 0; font-family: Georgia, serif; font-size: 40px; letter-spacing: -0.04em; }
    .sub { margin: 0; color: var(--muted); }
    .bar-row { display: grid; grid-template-columns: minmax(80px, 1fr) 1.6fr auto; gap: 8px; align-items: center; font-size: 14px; }
    .bar-track { height: 8px; background: var(--track); border-radius: 999px; overflow: hidden; }
    .bar-fill { display: block; height: 100%; background: var(--accent); border-radius: inherit; }
    .bar-row.is-top .bar-fill { background: #0a4f3d; }
    .bar-pct { font-variant-numeric: tabular-nums; color: var(--muted); }
    .shot { margin: 0; }
    .frame { position: relative; border-radius: 12px; overflow: hidden; background: #111; }
    .frame img { display: block; width: 100%; height: auto; }
    .box {
      position: absolute;
      border: 2px solid #ef6a32;
      box-shadow: inset 0 0 0 1px rgba(255,255,255,0.7);
    }
    .box span {
      position: absolute;
      left: 0;
      top: 0;
      transform: translateY(-100%);
      background: #ef6a32;
      color: white;
      font-size: 12px;
      padding: 2px 6px;
      white-space: nowrap;
    }
    figcaption, .usage { color: var(--muted); font-size: 13px; }
    details { color: var(--muted); font-size: 13px; }
    pre {
      overflow: auto;
      background: #1c1915;
      color: #f6f1e7;
      border-radius: 12px;
      padding: 12px;
      font-size: 12px;
    }
    @media (max-width: 640px) {
      .q-grid, .opt, .image-card, .bar-row { grid-template-columns: 1fr; }
      h1 { font-size: 30px; }
    }
  </style>
</head>
<body>
  <header>
    <div>
      <p class="eyebrow">TypeSafe · JEV : Image Capabilities</p>
      <h1>JEV questions</h1>
    </div>
    <div class="model">typesafe/jev-1.14</div>
  </header>
  <main>
    <form id="form">
      <section>
        <div>
          <h2>Context</h2>
          <p class="hint">Text the questions are about. Image names, such as photo, can be wrapped in backticks inside a question.</p>
        </div>
        <textarea id="state" name="state">I want to find the images uploaded by Sellers contains text or not or usable spec or not that we can directly use to suggest the correct option for ai ISQ</textarea>
      </section>
      <section>
        <div>
          <h2>Images</h2>
          <p class="hint">PNG or JPEG. JEV needs each side between 280 and 1568 pixels, so files are resized before they are sent. Name an image in a box question with backticks.</p>
        </div>
        <div id="drop" tabindex="0">
          <strong>Drop images here</strong>
          <span class="hint">or choose files</span>
          <input id="files" type="file" accept="image/png,image/jpeg,image/webp" multiple hidden />
        </div>
        <div id="images"></div>
      </section>
      <section>
        <div class="section-head">
          <div>
            <h2>Questions</h2>
            <p class="hint">Noul is yes or no. Score uses ordered levels. Choice picks one option. Box finds something in an image.</p>
          </div>
          <button class="ghost" id="add" type="button">Add question</button>
        </div>
        <div id="questions"></div>
      </section>
      <button class="primary" id="ask" type="submit">Get answers</button>
      <p class="error" id="form-error" hidden></p>
    </form>
    <section id="results" aria-live="polite">
      <h2>Answers</h2>
      <p class="empty" id="empty">Percentages show up here after you ask.</p>
      <div id="output"></div>
    </section>
  </main>
  <script>
    var images = [];
    var questions = [
      {
        uid: "q1",
        id: "question_0",
        type: "choice",
        instructions: "Does the product image uploaded by Seller consists text that can be used for Suggesting the product specification,",
        options: [
          { name: "0", description: "False, This doesn't contains Text" },
          { name: "1", description: "True, Yes It contains Usable Text" }
        ]
      }
    ];
    var uidN = 2;
    var colors = ["#ef6a32", "#0c6b52", "#1d4ed8", "#a16207"];

    function esc(value) {
      return String(value)
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;");
    }

    function pct(value) {
      var number = Number(value);
      if (!isFinite(number)) return "—";
      var scaled = number * 100;
      if (Math.abs(scaled - Math.round(scaled)) < 0.05) return Math.round(scaled) + "%";
      return scaled.toFixed(1) + "%";
    }

    function readQuestions() {
      var next = [];
      document.querySelectorAll(".q-card").forEach(function (card) {
        var uid = card.getAttribute("data-uid");
        var prev = questions.filter(function (item) { return item.uid === uid; })[0];
        var type = card.querySelector(".q-type").value;
        var options = prev ? prev.options.slice() : [];
        if (type === "score" || type === "choice") {
          options = [];
          card.querySelectorAll(".opt").forEach(function (row) {
            var name = row.querySelector(".opt-name").value;
            var desc = row.querySelector(".opt-desc");
            options.push({ name: name, description: desc ? desc.value : "" });
          });
        }
        next.push({
          uid: uid,
          id: card.querySelector(".q-id").value,
          type: type,
          instructions: card.querySelector(".q-instructions").value,
          options: options
        });
      });
      questions = next;
    }

    function readImages() {
      document.querySelectorAll(".image-card").forEach(function (card) {
        var id = card.getAttribute("data-id");
        var input = card.querySelector(".image-name");
        images.forEach(function (image) {
          if (image.id === id) image.name = input.value.trim();
        });
      });
    }

    function renderQuestions() {
      var root = document.getElementById("questions");
      root.innerHTML = "";
      questions.forEach(function (question) {
        var card = document.createElement("article");
        card.className = "q-card";
        card.setAttribute("data-uid", question.uid);
        var options = "";
        if (question.type === "score" || question.type === "choice") {
          var rows = question.options.map(function (option, index) {
            var desc = question.type === "choice"
              ? '<input class="opt-desc" type="text" value="' + esc(option.description) + '" placeholder="What this option means" />'
              : "";
            return '<div class="opt' + (question.type === "score" ? " levels" : "") + '">' +
              '<input class="opt-name" type="text" value="' + esc(option.name) + '" placeholder="' + (question.type === "score" ? "Level" : "Option name") + '" />' +
              desc +
              '<span class="row"><button class="link" type="button" data-move="-1" data-index="' + index + '">Up</button>' +
              '<button class="link" type="button" data-move="1" data-index="' + index + '">Down</button>' +
              '<button class="link" type="button" data-remove-opt="' + index + '">Remove</button></span></div>';
          }).join("");
          options = '<div class="options"><p class="hint">' +
            (question.type === "score" ? "Levels are ordered. The first one is the low end." : "Options are unordered. A description helps when the name is vague.") +
            '</p>' + rows + '<button class="ghost" type="button" data-add-opt>Add option</button></div>';
        } else if (question.type === "box") {
          options = '<p class="hint">Describe what to find, and name the image in backticks, for example the mug in \`photo\`.</p>';
        } else {
          options = '<p class="hint">The answer is the probability that this is true.</p>';
        }
        card.innerHTML =
          '<div class="q-grid"><input class="q-id" type="text" value="' + esc(question.id) + '" aria-label="Question name" />' +
          '<select class="q-type" aria-label="Question type">' +
          ["noul", "score", "choice", "box"].map(function (type) {
            return '<option value="' + type + '"' + (type === question.type ? " selected" : "") + ">" + type + "</option>";
          }).join("") +
          '</select></div>' +
          '<textarea class="q-instructions" aria-label="Instructions">' + esc(question.instructions) + "</textarea>" +
          options +
          '<button class="link" type="button" data-remove-q>Remove question</button>';
        root.appendChild(card);
      });
    }

    function renderImages() {
      var root = document.getElementById("images");
      root.innerHTML = "";
      images.forEach(function (image) {
        var card = document.createElement("article");
        card.className = "image-card";
        card.setAttribute("data-id", image.id);
        card.innerHTML =
          '<img alt="" src="' + image.preview + '" />' +
          '<label>Name<input class="image-name" type="text" value="' + esc(image.name) + '" /></label>' +
          '<button class="link" type="button" data-remove-image>Remove</button>';
        root.appendChild(card);
      });
    }

    function nextImageName() {
      var used = {};
      images.forEach(function (image) { used[image.name] = true; });
      if (!used.photo) return "photo";
      var n = 2;
      while (used["photo_" + n]) n += 1;
      return "photo_" + n;
    }

    function fileToImage(file) {
      return new Promise(function (resolve, reject) {
        var url = URL.createObjectURL(file);
        var img = new Image();
        img.onload = function () {
          var minSide = 280;
          var maxSide = 1568;
          var fits = img.width >= minSide && img.height >= minSide && img.width <= maxSide && img.height <= maxSide;
          if (fits && (file.type === "image/png" || file.type === "image/jpeg") && file.size <= 8000000) {
            var reader = new FileReader();
            reader.onload = function () {
              var dataUrl = String(reader.result);
              URL.revokeObjectURL(url);
              resolve({
                id: "img" + (uidN++),
                name: nextImageName(),
                format: file.type === "image/png" ? "png" : "jpg",
                dataBase64: dataUrl.split(",")[1],
                preview: dataUrl
              });
            };
            reader.onerror = function () {
              URL.revokeObjectURL(url);
              reject(new Error("Could not read " + file.name));
            };
            reader.readAsDataURL(file);
            return;
          }
          var scale = Math.min(1, maxSide / img.width, maxSide / img.height);
          var width = img.width * scale;
          var height = img.height * scale;
          if (width < minSide || height < minSide) {
            var grow = Math.max(minSide / Math.max(width, 1), minSide / Math.max(height, 1));
            if (width * grow <= maxSide && height * grow <= maxSide) {
              width *= grow;
              height *= grow;
            }
          }
          width = Math.max(1, Math.round(width));
          height = Math.max(1, Math.round(height));
          var canvas = document.createElement("canvas");
          canvas.width = Math.min(maxSide, Math.max(minSide, width));
          canvas.height = Math.min(maxSide, Math.max(minSide, height));
          var ctx = canvas.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          var fit = Math.min(canvas.width / width, canvas.height / height);
          var drawW = Math.max(1, Math.round(width * fit));
          var drawH = Math.max(1, Math.round(height * fit));
          ctx.drawImage(img, Math.round((canvas.width - drawW) / 2), Math.round((canvas.height - drawH) / 2), drawW, drawH);
          var dataUrl = canvas.toDataURL("image/jpeg", 0.86);
          URL.revokeObjectURL(url);
          resolve({
            id: "img" + (uidN++),
            name: nextImageName(),
            format: "jpg",
            dataBase64: dataUrl.split(",")[1],
            preview: dataUrl
          });
        };
        img.onerror = function () {
          URL.revokeObjectURL(url);
          reject(new Error("Could not read " + file.name + ". Use a PNG or JPEG."));
        };
        img.src = url;
      });
    }

    function showError(message) {
      var node = document.getElementById("form-error");
      node.hidden = !message;
      node.textContent = message || "";
    }

    async function addFiles(fileList) {
      readImages();
      var files = Array.prototype.slice.call(fileList || []);
      if (!files.length) return;
      showError("");
      try {
        for (var i = 0; i < files.length; i++) {
          if (images.length >= 6) {
            showError("You can upload at most 6 images.");
            break;
          }
          images.push(await fileToImage(files[i]));
        }
      } catch (error) {
        showError(error.message || "Could not read that image.");
      }
      renderImages();
    }

    function blankQuestion() {
      return {
        uid: "q" + (uidN++),
        id: "question_" + questions.length,
        type: "noul",
        instructions: "",
        options: []
      };
    }

    document.getElementById("questions").addEventListener("click", function (event) {
      var target = event.target;
      if (!(target instanceof HTMLElement)) return;
      readQuestions();
      var card = target.closest(".q-card");
      if (!card) return;
      var uid = card.getAttribute("data-uid");
      var question = questions.filter(function (item) { return item.uid === uid; })[0];
      if (target.hasAttribute("data-remove-q")) {
        questions = questions.filter(function (item) { return item.uid !== uid; });
        renderQuestions();
        return;
      }
      if (target.hasAttribute("data-add-opt")) {
        question.options.push({ name: "", description: "" });
        renderQuestions();
        return;
      }
      if (target.hasAttribute("data-remove-opt")) {
        question.options.splice(Number(target.getAttribute("data-remove-opt")), 1);
        renderQuestions();
        return;
      }
      if (target.hasAttribute("data-move")) {
        var index = Number(target.getAttribute("data-index"));
        var next = index + Number(target.getAttribute("data-move"));
        if (next < 0 || next >= question.options.length) return;
        var swap = question.options[index];
        question.options[index] = question.options[next];
        question.options[next] = swap;
        renderQuestions();
      }
    });

    document.getElementById("questions").addEventListener("change", function (event) {
      var target = event.target;
      if (!(target instanceof HTMLElement) || !target.classList.contains("q-type")) return;
      readQuestions();
      var card = target.closest(".q-card");
      var question = questions.filter(function (item) { return item.uid === card.getAttribute("data-uid"); })[0];
      if ((question.type === "score" || question.type === "choice") && question.options.length === 0) {
        question.options = [{ name: "", description: "" }, { name: "", description: "" }];
      }
      renderQuestions();
    });

    document.getElementById("add").addEventListener("click", function () {
      readQuestions();
      questions.push(blankQuestion());
      renderQuestions();
    });

    document.getElementById("images").addEventListener("click", function (event) {
      var target = event.target;
      if (!(target instanceof HTMLElement) || !target.hasAttribute("data-remove-image")) return;
      readImages();
      var id = target.closest(".image-card").getAttribute("data-id");
      images = images.filter(function (image) { return image.id !== id; });
      renderImages();
    });

    var drop = document.getElementById("drop");
    var files = document.getElementById("files");
    drop.addEventListener("click", function () { files.click(); });
    drop.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") files.click();
    });
    files.addEventListener("change", function () {
      addFiles(files.files);
      files.value = "";
    });
    ["dragenter", "dragover"].forEach(function (name) {
      drop.addEventListener(name, function (event) {
        event.preventDefault();
        drop.classList.add("hot");
      });
    });
    ["dragleave", "drop"].forEach(function (name) {
      drop.addEventListener(name, function (event) {
        event.preventDefault();
        drop.classList.remove("hot");
      });
    });
    drop.addEventListener("drop", function (event) { addFiles(event.dataTransfer.files); });

    function bar(label, value, top) {
      var width = Math.max(0, Math.min(100, Number(value) * 100));
      return '<div class="bar-row' + (top ? " is-top" : "") + '"><span>' + esc(label) + '</span>' +
        '<span class="bar-track"><span class="bar-fill" style="width:' + width + '%"></span></span>' +
        '<span class="bar-pct">' + pct(value) + "</span></div>";
    }

    function imageFor(question) {
      var text = question.instructions || "";
      for (var i = 0; i < images.length; i++) {
        if (text.indexOf("\`" + images[i].name + "\`") !== -1) return images[i];
      }
      return images.length === 1 ? images[0] : null;
    }

    function renderResults(data, asked) {
      var output = document.getElementById("output");
      var empty = document.getElementById("empty");
      output.innerHTML = "";
      empty.hidden = true;
      var answers = data && data.answers ? data.answers : {};
      var boxesByImage = {};

      asked.forEach(function (question) {
        var answer = answers[question.id];
        var card = document.createElement("article");
        card.className = "answer";
        if (!answer) {
          card.innerHTML = "<h3>" + esc(question.id) + '</h3><p class="sub">No answer returned.</p>';
          output.appendChild(card);
          return;
        }
        var html = '<p class="kicker">' + esc(answer.type || question.type) + "</p><h3>" + esc(question.id) + "</h3>";
        if (answer.type === "noul") {
          var yes = Number(answer.noul);
          html += '<p class="big">' + (yes >= 0.5 ? "Yes" : "No") + " · " + pct(yes) + "</p>";
          html += bar("Yes", yes, yes >= 0.5);
          html += bar("No", 1 - yes, yes < 0.5);
        } else if (answer.type === "choice" || answer.type === "score") {
          var probs = answer.probabilities || {};
          var entries = Object.keys(probs).map(function (key) {
            var legend = answer.legend && answer.legend[key] ? answer.legend[key] : key;
            if (answer.type === "score" && question.options[Number(key)]) legend = question.options[Number(key)].name || legend;
            return { key: key, label: String(legend), value: Number(probs[key]) };
          });
          entries.sort(function (a, b) { return b.value - a.value; });
          var winner = entries[0];
          if (winner) {
            html += '<p class="big">' + esc(winner.label) + " · " + pct(winner.value) + "</p>";
          } else if (answer.type === "score" && answer.score != null && Number(answer.score) >= 0 && Number(answer.score) <= 1) {
            html += '<p class="big">' + pct(answer.score) + "</p>";
          } else {
            html += '<p class="big">' + esc(answer.score != null ? answer.score : answer.choice || "—") + "</p>";
          }
          if (answer.type === "score") html += '<p class="sub">Score ' + esc(answer.score) + (answer.confidence != null ? " · confidence " + pct(answer.confidence) : "") + "</p>";
          if (answer.type === "choice" && answer.confidence != null) html += '<p class="sub">Selected ' + esc(answer.choice) + " · confidence " + pct(answer.confidence) + "</p>";
          entries.forEach(function (entry, index) { html += bar(entry.label, entry.value, index === 0); });
        } else if (answer.type === "box" && answer.box) {
          html += '<p class="big">' + (answer.confidence == null ? "Located" : pct(answer.confidence)) + "</p>";
          html += '<p class="sub">' + (answer.confidence == null ? "Box is drawn on the image." : "Confidence. Box is drawn on the image.") + "</p>";
          var shot = imageFor(question);
          if (shot) {
            if (!boxesByImage[shot.id]) boxesByImage[shot.id] = { image: shot, boxes: [] };
            boxesByImage[shot.id].boxes.push({ label: question.id, box: answer.box, color: colors[Object.keys(boxesByImage).length % colors.length] });
          } else {
            html += '<p class="sub">top ' + answer.box.top + ", left " + answer.box.left + ", right " + answer.box.right + ", bottom " + answer.box.bottom + "</p>";
          }
        }
        card.innerHTML = html;
        output.appendChild(card);
      });

      Object.keys(boxesByImage).forEach(function (id) {
        var group = boxesByImage[id];
        var fig = document.createElement("figure");
        fig.className = "shot";
        var frame = document.createElement("div");
        frame.className = "frame";
        var img = document.createElement("img");
        img.src = group.image.preview;
        img.alt = group.image.name;
        frame.appendChild(img);
        group.boxes.forEach(function (item, index) {
          var mark = document.createElement("div");
          mark.className = "box";
          mark.style.borderColor = colors[index % colors.length];
          mark.style.top = (Number(item.box.top) * 100) + "%";
          mark.style.left = (Number(item.box.left) * 100) + "%";
          mark.style.width = ((Number(item.box.right) - Number(item.box.left)) * 100) + "%";
          mark.style.height = ((Number(item.box.bottom) - Number(item.box.top)) * 100) + "%";
          var cap = document.createElement("span");
          cap.style.background = colors[index % colors.length];
          cap.textContent = item.label + (item.box ? "" : "");
          mark.appendChild(cap);
          frame.appendChild(mark);
        });
        var caption = document.createElement("figcaption");
        caption.textContent = group.image.name;
        fig.appendChild(frame);
        fig.appendChild(caption);
        output.appendChild(fig);
      });

      if (data.usage) {
        var usage = document.createElement("p");
        usage.className = "usage";
        usage.textContent = (data.model ? data.model + " · " : "") + (data.usage.input_tokens || 0) + " input tokens, " + (data.usage.output_tokens || 0) + " output tokens";
        output.appendChild(usage);
      }
      var details = document.createElement("details");
      var summary = document.createElement("summary");
      summary.textContent = "Raw response";
      var pre = document.createElement("pre");
      pre.textContent = JSON.stringify(data, null, 2);
      details.appendChild(summary);
      details.appendChild(pre);
      output.appendChild(details);
    }

    document.getElementById("form").addEventListener("submit", async function (event) {
      event.preventDefault();
      readQuestions();
      readImages();
      showError("");
      var button = document.getElementById("ask");
      var asked = questions.map(function (question) {
        return {
          id: question.id.trim(),
          type: question.type,
          instructions: question.instructions.trim(),
          options: question.options.map(function (option) {
            return { name: option.name.trim(), description: (option.description || "").trim() };
          }).filter(function (option) { return option.name; })
        };
      });
      var payload = {
        state: document.getElementById("state").value,
        questions: asked,
        images: images.map(function (image) {
          return { name: image.name, format: image.format, dataBase64: image.dataBase64 };
        })
      };
      button.disabled = true;
      button.textContent = "Asking JEV…";
      try {
        var response = await fetch("/jev/ask", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(payload)
        });
        var body = await response.json();
        if (!response.ok) throw new Error(body.error || "The request failed.");
        renderResults(body, asked);
      } catch (error) {
        showError(error.message || "The request failed.");
      } finally {
        button.disabled = false;
        button.textContent = "Get answers";
      }
    });

    renderQuestions();
    renderImages();
  </script>
</body>
</html>`;
