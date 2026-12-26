/* Messager Angel Helper: one place for settings, the menu and the footer.
   When your YouTube channel is ready, put its channel ID below (it starts with UC).
   The Live page and the Podcast page then show your videos by themselves. */
const SITE = {
  showArkVideos: false,        // paused until Ark Of Grace Ministries says yes; set to true to turn her videos back on
  youtubeChannelId: "UClrFMiY-Gle5LUa571eyQQg",   // Ark Of Grace Ministries
  podcastPlaylistId: "",       // e.g. "PLxxxxxxxxxxxxxxxx" (your podcast playlist on YouTube)
  applePodcastUrl: "",         // your show's Apple Podcasts link, once it's approved
  spotifyPodcastUrl: "",       // your show's Spotify link, once it's approved
  newsPlaylistId: "UUlrFMiY-Gle5LUa571eyQQg",     // every upload on the channel, newest first (swap for a playlist ID to narrow it)
  newsVideoId: "STZKu-2iwJ8",  // newest single report, used until the playlist is set
  newsVideoIsShort: true,      // true for a YouTube Short (tall video)
  email: "messagerangelhelper@proton.me",
  booking: "https://calendar.app.google/EN2JKFxhsdDoq1B26",
  whatsapp: "https://call.whatsapp.com/video/TAD4dhy5UKtOZpl9NphkJj",
  cashapp: "https://cash.app/$messengerangelhelper",
  youtube: "https://www.youtube.com/@arkofgraceministries",
  facebook: "",
  tiktok: "",
};

const PAGES = [
  ["index.html", "Home"],
  ["live.html", "Live", "live-link"],
  ["podcast.html", "Podcast"],
  ["teaching.html", "Teaching"],
  ["news.html", "End Time News"],
  ["allthingsbiblical/", "All Things Biblical"],
  ["advertise.html", "Advertise"],
  ["contact.html", "Contact & Give"],
];

(function () {
  const here = location.pathname.split("/").pop() || "index.html";
  const nav = PAGES.map(([href, label, cls]) =>
    `<a href="${href}" class="${cls || ""} ${href === here ? "on" : ""}">${label}</a>`).join("");
  const header = document.getElementById("site-header");
  if (header) {
    header.innerHTML = `<div class="bar"><div class="bar-in">
      <a class="brand" href="index.html">✝ MESSAGER ANGEL HELPER<small>TEACHING • PODCAST • LIVE • OUTREACH</small></a>
      <button class="menu-btn" aria-label="Menu" onclick="document.querySelector('.nav').classList.toggle('open')">☰ Menu</button>
      <nav class="nav">${nav}</nav></div></div>`;
  }

  if (!SITE.showArkVideos) {
    document.querySelectorAll(".credit, .news-in").forEach((el) => (el.style.display = "none"));
  }
  const social = [["Ark Of Grace Ministries on YouTube", SITE.showArkVideos ? SITE.youtube : ""], ["Facebook", SITE.facebook], ["TikTok", SITE.tiktok]]
    .filter(([, url]) => url).map(([n, url]) => `<a href="${url}" target="_blank" rel="noopener">${n}</a>`).join("<br>");
  const footer = document.getElementById("site-footer");
  if (footer) {
    const yes = `mailto:${SITE.email}?subject=${encodeURIComponent("I gave my life to Jesus today")}&body=${encodeURIComponent("Hi, I prayed to receive Jesus as my Lord and Savior today.\n\nMy name:\nBest way to reach me:\nCan you pray with me?")}`;
    const isHome = here === "index.html";
    const invite = isHome ? `<section class="salvation" id="salvation"><div class="salvation-in">
      <div class="eyebrow">An invitation for you</div>
      <h2>Jesus Is Calling You Home</h2>
      <p>No matter where you've been or what you've done, God loves you and wants a relationship with you. Salvation is a free gift. You can receive it right now, right where you are.</p>
      <div class="steps">
        <div class="step"><b>1. Admit</b><p>We have all sinned and need a Savior.</p><i>“For all have sinned, and come short of the glory of God.” Romans 3:23</i></div>
        <div class="step"><b>2. Believe</b><p>Jesus died for your sins and rose again.</p><i>“For God so loved the world, that he gave his only begotten Son.” John 3:16</i></div>
        <div class="step"><b>3. Confess</b><p>Call on Jesus as your Lord.</p><i>“If thou shalt confess with thy mouth the Lord Jesus… thou shalt be saved.” Romans 10:9</i></div>
      </div>
      <p>If you're ready, pray this from your heart:</p>
      <div class="prayer">Lord Jesus, I know I am a sinner and I need You. I believe You died on the cross for my sins and rose from the dead. I turn from my sins and invite You into my heart and my life. I receive Your forgiveness and Your gift of eternal life. Be my Lord and Savior. In Jesus' name, Amen.</div>
      <p>Did you pray that prayer? We want to celebrate with you, pray for you and help you take your next steps.</p>
      <div class="buttons" style="justify-content:center">
        <a class="btn" href="${yes}">🙏 I PRAYED THIS PRAYER</a>
        <a class="btn alt" href="${SITE.booking}" target="_blank" rel="noopener">📅 TALK WITH SOMEONE</a>
      </div>
    </div></section>` : `<section class="mini-invite"><div class="eyebrow">An invitation for you</div>
      <h2>Jesus Is Calling You Home</h2><p>God loves you, and salvation is a free gift you can receive right now.</p>
      <a class="btn" href="index.html#salvation">✝ LEARN HOW TO KNOW JESUS</a></section>`;
    footer.innerHTML = invite + `
    <footer class="foot"><div class="foot-in">
      <div><strong>✝ Messager Angel Helper</strong><br>Teaching • Podcast • Live • Outreach • Healing • Restoration<br><br>“The love of Christ constraineth us.” 2 Corinthians 5:14</div>
      <div><b style="color:#fff">Explore</b><br>${PAGES.slice(1, 8).map(([h, l]) => `<a href="${h}">${l}</a>`).join("<br>")}</div>
      <div><b style="color:#fff">Connect</b><br><a href="mailto:${SITE.email}">${SITE.email}</a><br><a href="${SITE.booking}" target="_blank" rel="noopener">Book a session</a><br><a href="${SITE.cashapp}" target="_blank" rel="noopener">Give through Cash App</a>${social ? "<br>" + social : ""}</div>
    </div><div class="copy">© ${new Date().getFullYear()} Messager Angel Helper. Scripture quotations are from the King James Version.</div></footer>`;
  }

  // Podcast page: episodes from podcast/episodes.json, plus "listen on" buttons.
  const list = document.getElementById("episodeList");
  if (list) {
    const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    fetch("podcast/episodes.json", { cache: "no-store" }).then((r) => r.json()).then((eps) => {
      if (!eps.length) { list.innerHTML = `<p class="credit dark" style="text-align:center">The first episode is coming soon.</p>`; return; }
      list.innerHTML = eps.map((e, i) => `<div class="episode"><div class="num">${eps.length - i}</div><div style="flex:1">
        <h3>${esc(e.title)}</h3><p>${esc(e.date)}${e.seconds ? " · " + Math.round(e.seconds / 60) + " min" : ""}</p><p>${esc(e.description)}</p>
        <audio controls preload="none" src="podcast/episodes/${encodeURIComponent(e.file)}" style="width:100%;margin-top:8px"></audio></div></div>`).join("");
    }).catch(() => {});
    const subs = document.querySelector(".podcast-subscribe");
    if (subs) subs.innerHTML = [["🎧 Apple Podcasts", SITE.applePodcastUrl], ["🟢 Spotify", SITE.spotifyPodcastUrl]]
      .filter(([, u]) => u).map(([n, u]) => `<a class="btn purple" href="${u}" target="_blank" rel="noopener">${n}</a>`).join("")
      + `<a class="btn ghost" href="podcast/feed.xml">📡 Podcast feed (RSS)</a>`;
  }

  // Live and podcast players: show the video once a channel or playlist is set.
  document.querySelectorAll("[data-player]").forEach((box) => {
    const kind = box.dataset.player;
    let src = "";
    if (!SITE.showArkVideos && (kind === "live" || kind === "news")) return;
    if (kind === "live" && SITE.youtubeChannelId) src = `https://www.youtube.com/embed/live_stream?channel=${SITE.youtubeChannelId}`;
    if (kind === "news" && SITE.newsPlaylistId) src = `https://www.youtube.com/embed/videoseries?list=${SITE.newsPlaylistId}`;
    else if (kind === "news" && SITE.newsVideoId) {
      src = `https://www.youtube.com/embed/${SITE.newsVideoId}?rel=0`;
      if (SITE.newsVideoIsShort) box.classList.add("short");
    }
    if (kind === "podcast" && SITE.podcastPlaylistId) src = `https://www.youtube.com/embed/videoseries?list=${SITE.podcastPlaylistId}`;
    if (src) box.innerHTML = `<iframe src="${src}" title="${kind === "live" ? "Live stream" : "Podcast"}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
  });
})();
