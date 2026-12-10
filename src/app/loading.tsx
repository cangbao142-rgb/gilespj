export default function Loading() {
  return (
    <div className="container" style={{ paddingTop: 56 }}>
      <div className="loading-skeleton" aria-hidden="true">
        <div className="skel skel-title" />
        <div className="skel skel-line" />
        <div className="skel skel-line skel-short" />
        <div className="skel-card" />
        <div className="skel-card" />
        <div className="skel-card" />
      </div>
    </div>
  );
}
