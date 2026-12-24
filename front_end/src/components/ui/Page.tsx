import Link from "next/link";

type Props = {
  titre: string;
  sousTitre?: string;
  /** Page précédente dans le fil d'Ariane */
  parent?: { titre: string; href: string };
  children: React.ReactNode;
};

export default function Page({ titre, sousTitre, parent, children }: Props) {
  return (
    <div className="content-wrapper">
      <section className="content-header">
        <h1>
          {titre} {sousTitre && <small>{sousTitre}</small>}
        </h1>
        <ol className="breadcrumb">
          <li>
            <Link href="/dashboard">
              <i className="fa fa-dashboard" /> Accueil
            </Link>
          </li>
          {parent && (
            <li>
              <Link href={parent.href}>{parent.titre}</Link>
            </li>
          )}
          <li className="active">{sousTitre ?? titre}</li>
        </ol>
      </section>
      <section className="content">{children}</section>
    </div>
  );
}
