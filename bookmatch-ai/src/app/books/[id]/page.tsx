export default async function BookDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return <main className="home-main"><p className="eyebrow">Book details</p><h1>Coming soon</h1><p>Book details for {id} will be added in a later stage.</p></main>;
}