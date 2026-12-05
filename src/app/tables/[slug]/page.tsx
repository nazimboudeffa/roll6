import TablePage from "@/components/TablePage";

export default async function Page({
  params,
}: Readonly<{
  params: Promise<{ slug: string }>;
}>) {
  const slug = (await params).slug;

  return (
    <main className="m-auto my-10 flex max-w-6xl flex-col items-center gap-5 px-3 md:flex-row md:items-start">
      <TablePage slug={slug} />
    </main>
  );
}
