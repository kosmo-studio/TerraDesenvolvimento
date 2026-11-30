import { useParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ArtigoTemplate from "@/components/interno/Artigo";
import { todasAsNoticias } from "@/components/data/noticias";

export default function DetalheNoticia() {
  const { slug } = useParams();
  const artigo = todasAsNoticias.find((noticia) => noticia.slug === slug);

  if (!artigo) {
    return (
      <div>
        <Header />
        <main className="pt-32 text-center">
          <h1 className="text-2xl font-bold text-terra-navy">
            Notícia não encontrada!
          </h1>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-white">
      <Header />
      <main className="pt-20">
        <ArtigoTemplate artigo={artigo} />
      </main>
      <Footer />
    </div>
  );
}
