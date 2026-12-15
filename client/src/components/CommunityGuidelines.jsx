export const guidelines = ['Community guidelines',
        ['Respect your peers', 'Agree on a goal, arrive on time and cancel early if you cannot attend.'],
        ['Keep sessions private', 'Keep meeting links between participants. Ask before recording. Named chat rooms are shared spaces.'],
        ['Support independent learning', 'Explain your reasoning and give feedback. Let learners complete their own assignments.']];

export default function CommunityGuidelines() {
    const [title, ...rules] = guidelines;
    return (
        <section className="card mt-6 flex flex-col sm:flex-row items-center gap-6 lg:p-8">
            <div className="flex-1">
                <h2 className="text-2xl mb-5">{title}</h2>
                <ul className="space-y-4">
                    {rules.map(([heading, text]) => (
                        <li key={heading}>
                            <h3 className="text-base">{heading}</h3>
                            <p className="text-sm text-slate-600 leading-relaxed">{text}</p>
                        </li>
                    ))}
                </ul>
            </div>
            <img src="/community-guidelines.jpg" alt="" width="648" height="432" className="w-52 sm:w-1/3 max-w-xs" />
        </section>
    );
}
