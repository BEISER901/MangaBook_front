export default function MangaInfoLayout({
    children
}: {
    children: React.ReactNode
}) {
    return (
        <body className="bg-white h-[100vh]">
            <section className="h-full">{children}</section>
        </body>
    )
}
