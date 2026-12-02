/**
<h1>Diple, pilote javascript</h1>
<p>
Code spécifique aux identifiants Diple. À insérer en pied de page.
Nécessite Tree.js et Cookie.js.
</p>

*/


var Diple = {
  load: function() {
    var navDiv=document.getElementById("nav");
    var navDiv2=document.getElementById("nav2");
    // append included nav in template nav
    if (navDiv && navDiv2) {
      // no autotoc if nav is given in the doc ?
      // var toc=document.getElementById("toc");
      // toc.parentNode.removeChild(toc);
      navDiv.appendChild(navDiv2);
    }
    else if (navDiv2) navDiv2.id="nav";
    var articleDiv=document.getElementById("article");
    var articleDiv2=document.getElementById("article2"); // article from included file
    if (articleDiv && articleDiv2) articleDiv.appendChild(articleDiv2);
    else if (articleDiv2) articleDiv2.id="article";
    if (window.Tree) {Tree.load("nav"); Tree.create("toc");}
    if (window.Cookie) var navScroll=Cookie.get("navScroll");
    if( navScroll && navDiv ) { navDiv.scrollTop=navScroll; }
    if (navDiv && window.Cookie) navDiv.onscroll=function(event){Cookie.set("navScroll", this.scrollTop);};

  },
  /**
   * Hilite an anchor element
   */
  hash: function (id) {
    // id maybe an Event
    if (id && id.stopPropagation) id=null;
    // if another element has been hilited
    if (!this.window.anchorLast);
    else {
      this.window.anchorLast.className=this.window.anchorLast.className.replace(/ *mark */g, '');
    }
    if (!id) {
      id=window.location.hash;
      if(id.indexOf('#') != 0) return false;
      id=id.substring(1);
    }
    var o=document.getElementById(id);
    // if (!o) take from anchors array ?
    if(!o) return false;
    if (o.className.indexOf("mark") > -1) return false;
    o.className += " mark";
    this.window.anchorLast=o;
    // here it's OK, but an event scroll the page to its right place after
    return false;
  },
}



// bottom load
if (window.document.documentElement) {
  Diple.load();
}
// scroll event seems enough
if (window.addEventListener) {
  window.addEventListener('load', Diple.hash, false);
  if ("onhashchange"  in window) window.addEventListener("hashchange", Diple.hash, false);
  else {
    // window.addEventListener('scroll', Diple.hash, false);
  }
}
else if(window.attachEvent) {
  window.attachEvent('onload', Diple.hash);
  if ("onhashchange"  in window) window.attachEvent("onhashchange", Diple.hash);
  else {
    // window.attachEvent('onscroll', Diple.hash);
  }
}
