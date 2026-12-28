// src/components/portfolio/Education.tsx
import EntryDetail, { Detail } from './EntryDetail';

const education: { period: string; degree: string; institution: string; logo: string; details?: Detail[] }[] = [
    { period: '09.2023 – Heute', degree: 'Bachelor of Science in Informatik', institution: 'OST – Ostschweizer Fachhochschule, Rapperswil', logo: 'OST-logo.jpg',
        details: [
            {
                title: 'Studienarbeit Lava Lamp Randomness',
                description: 'Von waberndem, heissem Wachs zu kryptografisch sicheren Zufallszahlen.',
                link: { label: 'Zufallszahlen?', url: 'https://vm-7.i-ost.ch' },
                image: 'lava-lamp-card.png',
                downloads: [
                    { label: 'Bericht', file: 'sa-documentation.pdf' },
                    { label: 'Abstract', file: 'sa-abstract.pdf' },
                ],
            },
        ],
    },
    { period: '02.2025 – 07.2025', degree: 'Auslandsaufenthalt Erasmus+', institution: 'Fachhochschule Technikum Wien, Wien Österreich', logo: 'fh-technikum-wien-logo.png' },
    { period: '08.2021 – 06.2022', degree: 'Technische Berufsmaturität (BMS)', institution: 'Gewerbliche Berufsschule, Chur', logo: 'gbchur-logo.png' },
    { period: '08.2017 – 07.2021', degree: 'Automatiker EFZ', institution: 'Gewerbliche Berufsschule, Chur', logo: 'gbchur-logo.png' },
];

const Education = () => {
    return (
        <article className="space-y-4">
            <h2 className="text-xl font-semibold text-primary">Ausbildung</h2>
            <div className="grid grid-cols-1 gap-4 border-2 border-base-300 rounded-lg p-1 dark:border-none dark:bg-base-200">
                <table className="table">
                    <tbody>
                    {education.map((edu, index) => (
                        <tr key={index}>
                            <td>
                                <div className="grid gap-2 md:grid-flow-col md:auto-cols-fr">
                                    <div className="flex items-start gap-8">
                                        <div className="avatar shrink-0">
                                            <div className="mask mask-squircle h-12 w-12">
                                                <img src={edu.logo} alt={edu.institution} />
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-sm opacity-60">{edu.period}</div>
                                            <div className="font-normal">{edu.degree}</div>
                                            <div className="font-light">{edu.institution}</div>
                                        </div>
                                    </div>
                                    {edu.details?.map((detail) => (
                                        <EntryDetail key={detail.title} {...detail} />
                                    ))}
                                </div>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </article>
    );
};

export default Education;