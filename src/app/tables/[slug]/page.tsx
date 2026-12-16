import TablePage from "@/components/TablePage";

export default async function Page({
  params,
}: Readonly<{
  params: Promise<{ slug: string }>;
}>) {
  const slug = (await params).slug;

  return (
    <main className="page-shell flex flex-col items-center gap-5 md:flex-row md:items-start">
      <TablePage slug={slug} />
    </main>
  );
}
