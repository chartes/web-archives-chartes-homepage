// JavaScript Document
<!--
					
					//D'autres scripts sur http://www.toutjavascript.com
					//Si vous utilisez ce script, merci de m'avertir !  < webmaster@toutjavascript.com >
					//Auteur original :Olivier Hondermarck  <webmaster@toutjavascript.com>
					//Modifs compatibilit‚ Netscape 6/Mozilla : C‚dric Lamalle 09/2001 <cedric@cpac.embrapa.br>
					//Correction Mac IE5 (Merci Fred)
					
					var IB=new Object;
					var posX=0;posY=0;
					var xOffset=0;yOffset=20;
					function AffNote(texte,x) {
				
					  contenu2="<TABLE border=0 cellspacing=0 cellpadding="+IB.NbPixel+"><TR bgcolor='"+IB.ColContour+"'><TD><TABLE border=0 cellpadding=2 cellspacing=0 bgcolor='"+IB.ColFond+"'><TR><TD><FONT size='-1' face='arial' color='"+IB.ColTexte+"'>"+texte+"</FONT></TD></TR></TABLE></TD></TR></TABLE>&nbsp;";
					  
					  var finalPosX=x+180;
					  if (finalPosX<0) finalPosX=0;
					  if (document.layers) {
					    document.layers["Bulle2"].document.write(contenu2);
					    document.layers["Bulle2"].document.close();
					    document.layers["Bulle2"].top=posY+yOffset;
					    document.layers["Bulle2"].left=finalPosX;
					    document.layers["Bulle2"].visibility="show";}
					  if (document.all) {
					    //var f=window.event;
					    //doc=document.body.scrollTop;
					    Bulle2.innerHTML=contenu2;
					    document.all["Bulle2"].style.top=posY+yOffset;
					    document.all["Bulle2"].style.left=finalPosX;//f.x-xOffset;
					    document.all["Bulle2"].style.visibility="visible";
					  }
					  //modif CL 09/2001 - NS6 : celui-ci ne supporte plus document.layers mais document.getElementById
					  else if (document.getElementById) {
					    document.getElementById("Bulle2").innerHTML=contenu2;
					    document.getElementById("Bulle2").style.top=posY+yOffset;
					    document.getElementById("Bulle2").style.left=finalPosX;
					    document.getElementById("Bulle2").style.visibility="visible";
					  }
					}
					function getMousePos(e) {
					  if (document.all) {
					  posX=event.x+document.body.scrolLeft; 
					  posY=event.y+document.body.scrollTop;
					  }
					  else {
					  posX=e.pageX; //modifs CL 09/2001 - NS6 : celui-ci ne supporte pas e.x et e.y
					  posY=e.pageY; 
					  }
					}
					function HideNote() {
						if (document.layers) {document.layers["Bulle2"].visibility="hide";}
						if (document.all) {document.all["Bulle2"].style.visibility="hidden";}
						else if (document.getElementById){document.getElementById("Bulle2").style.visibility="hidden";}
					}
					
					function InitNote(ColTexte,ColFond,ColContour,NbPixel) {
						IB.ColTexte=ColTexte;IB.ColFond=ColFond;IB.ColContour=ColContour;IB.NbPixel=NbPixel;
						if (document.layers) {
							window.captureEvents(Event.MOUSEMOVE);window.onMouseMove=getMousePos;
							document.write("<LAYER name='Bulle2' top=0 left=0 width=300 visibility='hide'></LAYER>");
						}
						if (document.all) {
							document.write("<DIV id='Bulle2' style='position: absolute;top:0;left:0;width:300;visibility:hidden;'></DIV>");
							document.onmousemove=getMousePos;
						}
						//modif CL 09/2001 - NS6 : celui-ci ne supporte plus document.layers mais document.getElementById
						else if (document.getElementById) {
						        document.onmousemove=getMousePos;
						        document.write("<DIV id='Bulle2' style='position: absolute;top:0;left:0;width:300;visibility:hidden;'></DIV>");
						}
					
					}
					InitNote("#C61000","#FFFFFF","white",0);
					// InitBulle(couleur de texte, couleur de fond, couleur de contour taille contour)//-->
					
//-->