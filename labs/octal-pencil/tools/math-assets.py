"""Regenerate prebuilt SVG math with Lucida Bright from a licensed TeX installation."""
import subprocess, tempfile, pathlib, fitz
out=pathlib.Path(__file__).resolve().parents[1]/"public"/"math"
terms={f"p{n}":"+".join(s for k,s in [(4,"t^2"),(2,"t"),(1,"1")] if n&k) or "0" for n in range(8)}
terms.update(ringbasis=r"(x^3,x^2,x\mid y^3,y^2,y)",corner=r"f(A,B,C,D)=\overline{B}\,\overline{D}",field=r"\mathbb{F}_{8}\cong\mathbb{F}_{2}[t]/(t^{3}+t+1)")
with tempfile.TemporaryDirectory() as tmp:
 for name,expr in terms.items():
  tex=r"""\documentclass{article}
\pdfmapfile{=lucida.map}
\usepackage[T1]{fontenc}
\usepackage[T1,expert]{lucidabr}
\pagestyle{empty}
\begin{document}
\noindent \(\displaystyle """+expr+r"""\)
\end{document}"""
  pathlib.Path(tmp,"math.tex").write_text(tex)
  run=subprocess.run(["pdflatex","-interaction=nonstopmode","-halt-on-error","math.tex"],cwd=tmp,capture_output=True)
  if run.returncode: raise SystemExit(run.stdout.decode()[-3000:])
  with fitz.open(pathlib.Path(tmp,"math.pdf")) as d:
   p=d[0];bounds=fitz.Rect()
   for kind,box,*_ in p.get_bboxlog(): bounds|=fitz.Rect(box)
   bounds.x0-=.6;bounds.x1+=.6;bounds.y0-=.4;bounds.y1+=.4
   p.set_cropbox(bounds)
   (out/(name+".svg")).write_text(p.get_svg_image(text_as_path=True))
