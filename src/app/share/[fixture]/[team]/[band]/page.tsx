import { Metadata } from "next";

interface Props {
  params: Promise<{ fixture: string; team: string; band: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { fixture, team, band } = await params;
  return {
    title: `${team} scenario for ${fixture} — IPL NRR Tracker`,
    description: `See the NRR inflection band ${band} for ${team} in match ${fixture}.`,
    openGraph: {
      title: `IPL NRR Tracker — ${team} scenario`,
      description: `Band ${band}: See how this result changes the IPL standings.`,
      images: [
        {
          url: `/share/${fixture}/${team}/${band}/opengraph-image`,
          width: 1200,
          height: 630,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
    },
  };
}

export default async function SharePage({ params }: Props) {
  const { fixture, team, band } = await params;
  const bandNum = parseInt(band.replace("band-", ""), 10);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white rounded-2xl shadow-lg p-8 max-w-lg w-full text-center space-y-4">
        <h1 className="text-2xl font-bold text-gray-900">
          IPL NRR Scenario
        </h1>
        <p className="text-gray-600">
          Match: <strong>{fixture}</strong>
        </p>
        <p className="text-gray-600">
          Team: <strong>{team}</strong> | Band: <strong>{bandNum}</strong>
        </p>
        <a
          href="/scenario"
          className="inline-block mt-4 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700"
        >
          Explore More Scenarios
        </a>
      </div>
    </div>
  );
}
