import { Question } from '../types/exam';

export const TF_QUESTIONS: Question[] = [
  // Group A: Trickier Modified True/False (Q51–Q75)
  {
    index: 50,
    id: 'chem_tf_51',
    type: 'tf',
    setLabel: 'Part 2 · Group A',
    sourceNumber: 'Q51',
    prompt:
      'Chemical reactions can be sped up by catalysts, whereas nuclear decay rates are practically unaffected by temperature, pressure, or catalysts.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. Nuclear decay originates deep inside the nucleus and is virtually independent of external physical or chemical conditions.',
  },
  {
    index: 51,
    id: 'chem_tf_52',
    type: 'tf',
    setLabel: 'Part 2 · Group A',
    sourceNumber: 'Q52',
    prompt:
      'In a balanced nuclear equation, only the sum of atomic numbers ($Z$) is conserved; mass numbers ($A$) may change freely.',
    options: ['True', 'False'],
    correctIndex: 1,
    explanation:
      'False. Both the sum of atomic numbers ($\\sum Z$) and the sum of mass numbers ($\\sum A$) must be conserved on both sides.',
  },
  {
    index: 52,
    id: 'chem_tf_53',
    type: 'tf',
    setLabel: 'Part 2 · Group A',
    sourceNumber: 'Q53',
    prompt:
      'Isotopes of the same element always have identical nuclear decay modes and half-lives.',
    options: ['True', 'False'],
    correctIndex: 1,
    explanation:
      'False. Isotopes differ in neutron count ($N$) and $n/p$ ratio, giving them completely different stabilities, decay modes, and half-lives.',
  },
  {
    index: 53,
    id: 'chem_tf_54',
    type: 'tf',
    setLabel: 'Part 2 · Group A',
    sourceNumber: 'Q54',
    prompt:
      'A mass spectrometer separates ions solely based on their atomic number $Z$, regardless of mass.',
    options: ['True', 'False'],
    correctIndex: 1,
    explanation:
      'False. A mass spectrometer separates ions according to their mass-to-charge ratio ($m/z$), allowing isotopes with the same $Z$ to be resolved.',
  },
  {
    index: 54,
    id: 'chem_tf_55',
    type: 'tf',
    setLabel: 'Part 2 · Group A',
    sourceNumber: 'Q55',
    prompt:
      'For a neutral atom, the number of nucleons is always equal to the number of electrons.',
    options: ['True', 'False'],
    correctIndex: 1,
    explanation:
      'False. In a neutral atom, electrons equal protons ($Z$), not nucleons ($A = Z + N$).',
  },
  {
    index: 55,
    id: 'chem_tf_56',
    type: 'tf',
    setLabel: 'Part 2 · Group A',
    sourceNumber: 'Q56',
    prompt:
      'A nucleus with a larger total binding energy in $\\text{MeV}$ must have a higher average binding energy per nucleon than a lighter nucleus.',
    options: ['True', 'False'],
    correctIndex: 1,
    explanation:
      'False. A heavy nucleus has more nucleons so its total binding energy can be larger even while its binding energy per nucleon ($BE/A$) is lower.',
  },
  {
    index: 56,
    id: 'chem_tf_57',
    type: 'tf',
    setLabel: 'Part 2 · Group A',
    sourceNumber: 'Q57',
    prompt:
      'The actual measured mass of a bound nucleus is slightly less than the sum of the masses of its separated nucleons.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. The missing mass (mass defect, $\\Delta m$) is converted into nuclear binding energy via $E = \\Delta m c^2$.',
  },
  {
    index: 57,
    id: 'chem_tf_58',
    type: 'tf',
    setLabel: 'Part 2 · Group A',
    sourceNumber: 'Q58',
    prompt:
      'If the mass defect ($\\Delta m$) of a nucleus increases while $c$ stays constant, its nuclear binding energy decreases.',
    options: ['True', 'False'],
    correctIndex: 1,
    explanation:
      'False. Since $BE = \\Delta m \\, c^2$, binding energy is directly proportional to mass defect, so it increases.',
  },
  {
    index: 58,
    id: 'chem_tf_59',
    type: 'tf',
    setLabel: 'Part 2 · Group A',
    sourceNumber: 'Q59',
    prompt:
      'Alpha ($\\alpha$) particles have a higher ionizing power than beta ($\\beta$) particles, yet lower penetrating power.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. Because $\\alpha$ particles are massive and have a $+2$ charge, they ionize strongly over a very short range.',
  },
  {
    index: 59,
    id: 'chem_tf_60',
    type: 'tf',
    setLabel: 'Part 2 · Group A',
    sourceNumber: 'Q60',
    prompt: 'Beta ($\\beta$) particles travel faster than gamma ($\\gamma$) rays in a vacuum.',
    options: ['True', 'False'],
    correctIndex: 1,
    explanation:
      'False. Gamma rays are electromagnetic radiation traveling at the speed of light ($c$), which massive beta particles cannot surpass.',
  },
  {
    index: 60,
    id: 'chem_tf_61',
    type: 'tf',
    setLabel: 'Part 2 · Group A',
    sourceNumber: 'Q61',
    prompt:
      'Gamma ($\\gamma$) rays carry a positive electric charge because they originate from atomic nuclei.',
    options: ['True', 'False'],
    correctIndex: 1,
    explanation:
      'False. Gamma rays are high-energy photons with zero mass and zero electric charge (${}^{0}_{0}\\gamma$).',
  },
  {
    index: 61,
    id: 'chem_tf_62',
    type: 'tf',
    setLabel: 'Part 2 · Group A',
    sourceNumber: 'Q62',
    prompt:
      'A radioactive nucleus that emits a positron ($\\beta^+$) decreases its atomic number by $1$ without changing its mass number.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. Positron emission converts a proton to a neutron: ${}^{1}_{1}\\text{p} \\rightarrow {}^{1}_{0}\\text{n} + {}^{0}_{+1}\\text{e}$.',
  },
  {
    index: 62,
    id: 'chem_tf_63',
    type: 'tf',
    setLabel: 'Part 2 · Group A',
    sourceNumber: 'Q63',
    prompt: 'Electron capture increases the atomic number of the daughter nuclide by $1$.',
    options: ['True', 'False'],
    correctIndex: 1,
    explanation:
      'False. Electron capture turns a proton into a neutron (${}^{1}_{1}\\text{p} + {}^{0}_{-1}\\text{e} \\rightarrow {}^{1}_{0}\\text{n}$), so $Z$ decreases by $1$.',
  },
  {
    index: 63,
    id: 'chem_tf_64',
    type: 'tf',
    setLabel: 'Part 2 · Group A',
    sourceNumber: 'Q64',
    prompt:
      'In the reaction ${}^{27}_{13}\\text{Al} + {}^{1}_{0}\\text{n}_{(\\text{slow})} \\rightarrow {}^{28}_{13}\\text{Al} + \\gamma$, the mass number is conserved.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. Left side: $27 + 1 = 28$. Right side: $28 + 0 = 28$. Atomic number is also conserved ($13 + 0 = 13$).',
  },
  {
    index: 64,
    id: 'chem_tf_65',
    type: 'tf',
    setLabel: 'Part 2 · Group A',
    sourceNumber: 'Q65',
    prompt:
      'Bombarding ${}^{27}_{13}\\text{Al}$ with fast neutrons produces the exact same nuclides as bombarding it with slow neutrons.',
    options: ['True', 'False'],
    correctIndex: 1,
    explanation:
      'False. Slow neutrons favor neutron capture (${}^{28}_{13}\\text{Al}$), whereas fast neutrons can knock out particles to yield different nuclides.',
  },
  {
    index: 65,
    id: 'chem_tf_66',
    type: 'tf',
    setLabel: 'Part 2 · Group A',
    sourceNumber: 'Q66',
    prompt:
      'A neutron is generally more effective than a proton at penetrating a positively charged nucleus at low kinetic energy.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. Neutrons carry no electric charge and therefore experience no Coulomb repulsion from the nucleus.',
  },
  {
    index: 66,
    id: 'chem_tf_67',
    type: 'tf',
    setLabel: 'Part 2 · Group A',
    sourceNumber: 'Q67',
    prompt: 'All nuclei with atomic number greater than $83$ ($Z > 83$) are radioactive/unstable.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. Every element beyond bismuth ($Z = 83$) has no stable isotopes and undergoes radioactive decay.',
  },
  {
    index: 67,
    id: 'chem_tf_68',
    type: 'tf',
    setLabel: 'Part 2 · Group A',
    sourceNumber: 'Q68',
    prompt: 'Nuclei with atomic number below $20$ ($Z < 20$) tend to be most stable when $n \\approx p$.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. For light nuclei ($Z < 20$), the belt of stability lies close to $n/p \\approx 1$.',
  },
  {
    index: 68,
    id: 'chem_tf_69',
    type: 'tf',
    setLabel: 'Part 2 · Group A',
    sourceNumber: 'Q69',
    prompt:
      'In a nuclear reactor, increasing the insertion depth of control rods increases neutron multiplication.',
    options: ['True', 'False'],
    correctIndex: 1,
    explanation:
      'False. Inserting control rods deeper absorbs more neutrons and decreases neutron multiplication.',
  },
  {
    index: 69,
    id: 'chem_tf_70',
    type: 'tf',
    setLabel: 'Part 2 · Group A',
    sourceNumber: 'Q70',
    prompt: 'Heavy water ($\\text{D}_2\\text{O}$) can function as a moderator in nuclear reactors.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. $\\text{D}_2\\text{O}$ slows down fast neutrons without strongly absorbing them.',
  },
  {
    index: 70,
    id: 'chem_tf_71',
    type: 'tf',
    setLabel: 'Part 2 · Group A',
    sourceNumber: 'Q71',
    prompt:
      'Reactor-grade fuel rods are typically enriched to over $90\\%$ ${}^{235}\\text{U}$, similar to weapons-grade material.',
    options: ['True', 'False'],
    correctIndex: 1,
    explanation:
      'False. Power reactor fuel rods are typically enriched to only about $3\\text{--}4\\%$ ${}^{235}\\text{U}$.',
  },
  {
    index: 71,
    id: 'chem_tf_72',
    type: 'tf',
    setLabel: 'Part 2 · Group A',
    sourceNumber: 'Q72',
    prompt:
      'An uncontrolled fission chain reaction is the principle behind an atomic bomb, whereas a controlled one powers a reactor.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. Reactors regulate neutron flux with control rods to release energy steadily; atomic bombs allow rapid uncontrolled multiplication.',
  },
  {
    index: 72,
    id: 'chem_tf_73',
    type: 'tf',
    setLabel: 'Part 2 · Group A',
    sourceNumber: 'Q73',
    prompt: 'Nuclear fusion joins light nuclei into a heavier nucleus, releasing energy.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. Combining light nuclei (such as hydrogen isotopes into helium) converts a small mass defect into large amounts of energy.',
  },
  {
    index: 73,
    id: 'chem_tf_74',
    type: 'tf',
    setLabel: 'Part 2 · Group A',
    sourceNumber: 'Q74',
    prompt: 'Doubling the distance from a radiation source cuts the intensity in half.',
    options: ['True', 'False'],
    correctIndex: 1,
    explanation:
      'False. Under the inverse-square law ($I \\propto 1/d^2$), doubling distance reduces intensity to one-fourth ($1/4$).',
  },
  {
    index: 74,
    id: 'chem_tf_75',
    type: 'tf',
    setLabel: 'Part 2 · Group A',
    sourceNumber: 'Q75',
    prompt: 'Storing radioactive materials behind thick lead barriers helps reduce exposure.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. High-density shielding like thick lead effectively attenuates penetrating radiation such as $\\gamma$ rays.',
  },

  // Group B: Normal / Reframed True/False (Q76–Q100)
  {
    index: 75,
    id: 'chem_tf_76',
    type: 'tf',
    setLabel: 'Part 2 · Group B',
    sourceNumber: 'Q76',
    prompt: 'Nuclear reactions involve changes inside atomic nuclei.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. Nuclear reactions alter protons and/or neutrons within the nucleus, often transmuting one element into another.',
  },
  {
    index: 76,
    id: 'chem_tf_77',
    type: 'tf',
    setLabel: 'Part 2 · Group B',
    sourceNumber: 'Q77',
    prompt: 'Chemical reactions typically release much more energy per mole than nuclear reactions.',
    options: ['True', 'False'],
    correctIndex: 1,
    explanation:
      'False. Nuclear reactions release millions of times more energy per mole than ordinary chemical reactions.',
  },
  {
    index: 77,
    id: 'chem_tf_78',
    type: 'tf',
    setLabel: 'Part 2 · Group B',
    sourceNumber: 'Q78',
    prompt: 'Isotopes of an element share the same atomic number ($Z$).',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. Isotopes have the same number of protons ($Z$) but different numbers of neutrons ($N$).',
  },
  {
    index: 78,
    id: 'chem_tf_79',
    type: 'tf',
    setLabel: 'Part 2 · Group B',
    sourceNumber: 'Q79',
    prompt: 'Neutrons carry no electric charge.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. A neutron (${}^{1}_{0}\\text{n}$) is electrically neutral ($q = 0$).',
  },
  {
    index: 79,
    id: 'chem_tf_80',
    type: 'tf',
    setLabel: 'Part 2 · Group B',
    sourceNumber: 'Q80',
    prompt: 'Protium (${}^{1}_{1}\\text{H}$) is the hydrogen isotope that lacks neutrons.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. Protium contains $1$ proton and $0$ neutrons.',
  },
  {
    index: 80,
    id: 'chem_tf_81',
    type: 'tf',
    setLabel: 'Part 2 · Group B',
    sourceNumber: 'Q81',
    prompt: '${}^{235}\\text{U}$ and ${}^{238}\\text{U}$ have the same number of protons.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. Both are isotopes of uranium and therefore contain $Z = 92$ protons.',
  },
  {
    index: 81,
    id: 'chem_tf_82',
    type: 'tf',
    setLabel: 'Part 2 · Group B',
    sourceNumber: 'Q82',
    prompt: 'Mass defect represents the difference between calculated and actual nuclear mass.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. $\\Delta m = (Z m_p + N m_n) - m_{\\text{actual}}$.',
  },
  {
    index: 82,
    id: 'chem_tf_83',
    type: 'tf',
    setLabel: 'Part 2 · Group B',
    sourceNumber: 'Q83',
    prompt: 'Nuclear binding energy can be expressed in both joules ($\\text{J}$) and $\\text{MeV}$.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. Both are valid energy units ($1\\text{ MeV} \\approx 1.602 \\times 10^{-13}\\text{ J}$).',
  },
  {
    index: 83,
    id: 'chem_tf_84',
    type: 'tf',
    setLabel: 'Part 2 · Group B',
    sourceNumber: 'Q84',
    prompt: 'Alpha ($\\alpha$) particles are identical to helium-4 (${}^{4}_{2}\\text{He}$) nuclei.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. An alpha particle consists of $2$ protons and $2$ neutrons.',
  },
  {
    index: 84,
    id: 'chem_tf_85',
    type: 'tf',
    setLabel: 'Part 2 · Group B',
    sourceNumber: 'Q85',
    prompt: 'Beta ($\\beta$) particles are deflected by electric and magnetic fields.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. Because beta particles are electrically charged, both electric and magnetic fields deflect them.',
  },
  {
    index: 85,
    id: 'chem_tf_86',
    type: 'tf',
    setLabel: 'Part 2 · Group B',
    sourceNumber: 'Q86',
    prompt: 'Gamma ($\\gamma$) rays are electromagnetic radiation.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. Gamma rays are short-wavelength, high-energy electromagnetic photons.',
  },
  {
    index: 86,
    id: 'chem_tf_87',
    type: 'tf',
    setLabel: 'Part 2 · Group B',
    sourceNumber: 'Q87',
    prompt: 'Radioactive emissions can fog photographic film.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. Ionizing radiation exposes silver halide emulsion, which is how Becquerel first detected radioactivity.',
  },
  {
    index: 87,
    id: 'chem_tf_88',
    type: 'tf',
    setLabel: 'Part 2 · Group B',
    sourceNumber: 'Q88',
    prompt: 'Radiations can cause scintillations/flashes in zinc sulfide ($\\text{ZnS}$).',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. $\\text{ZnS}$ is a classic phosphor screen that emits visible flashes when struck by ionizing radiation.',
  },
  {
    index: 88,
    id: 'chem_tf_89',
    type: 'tf',
    setLabel: 'Part 2 · Group B',
    sourceNumber: 'Q89',
    prompt: 'Beta-minus ($\\beta^-$) decay converts a neutron into a proton.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. ${}^{1}_{0}\\text{n} \\rightarrow {}^{1}_{1}\\text{p} + {}^{0}_{-1}\\text{e}$.',
  },
  {
    index: 89,
    id: 'chem_tf_90',
    type: 'tf',
    setLabel: 'Part 2 · Group B',
    sourceNumber: 'Q90',
    prompt: 'Alpha ($\\alpha$) decay reduces the atomic number ($Z$) by $2$.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. Loss of ${}^{4}_{2}\\text{He}$ reduces $Z$ by $2$ and $A$ by $4$.',
  },
  {
    index: 90,
    id: 'chem_tf_91',
    type: 'tf',
    setLabel: 'Part 2 · Group B',
    sourceNumber: 'Q91',
    prompt: 'Carbon-14 (${}^{14}\\text{C}$) is used for radiocarbon dating of organic material.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. Living organisms exchange ${}^{14}\\text{C}$ with the atmosphere; its decay after death reveals sample age.',
  },
  {
    index: 91,
    id: 'chem_tf_92',
    type: 'tf',
    setLabel: 'Part 2 · Group B',
    sourceNumber: 'Q92',
    prompt: 'Half-life ($t_{1/2}$) depends on room temperature in a laboratory.',
    options: ['True', 'False'],
    correctIndex: 1,
    explanation:
      'False. Nuclear half-life is a constant intrinsic property unaffected by temperature, pressure, or chemical state.',
  },
  {
    index: 92,
    id: 'chem_tf_93',
    type: 'tf',
    setLabel: 'Part 2 · Group B',
    sourceNumber: 'Q93',
    prompt: 'Artificial transmutation can be induced by particle bombardment.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. Bombarding stable nuclei with neutrons, protons, or alpha particles creates new elements or isotopes.',
  },
  {
    index: 93,
    id: 'chem_tf_94',
    type: 'tf',
    setLabel: 'Part 2 · Group B',
    sourceNumber: 'Q94',
    prompt: 'Nuclear fission splits a heavy nucleus into lighter nuclei.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. Fission breaks heavy nuclei like ${}^{235}\\text{U}$ into two smaller nuclei plus neutrons and energy.',
  },
  {
    index: 94,
    id: 'chem_tf_95',
    type: 'tf',
    setLabel: 'Part 2 · Group B',
    sourceNumber: 'Q95',
    prompt: 'The protective shield helps prevent radiation leakage outside the reactor.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. Thick concrete and steel containment shields protect workers and the surrounding environment.',
  },
  {
    index: 95,
    id: 'chem_tf_96',
    type: 'tf',
    setLabel: 'Part 2 · Group B',
    sourceNumber: 'Q96',
    prompt: 'Coolants remove heat from the reactor core.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. Coolants (water, heavy water, or molten sodium) carry thermal energy away from the core to generate steam.',
  },
  {
    index: 96,
    id: 'chem_tf_97',
    type: 'tf',
    setLabel: 'Part 2 · Group B',
    sourceNumber: 'Q97',
    prompt: 'Reactions in the Sun are driven primarily by nuclear fusion.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. The Sun fuses hydrogen nuclei into helium, releasing enormous radiant energy.',
  },
  {
    index: 97,
    id: 'chem_tf_98',
    type: 'tf',
    setLabel: 'Part 2 · Group B',
    sourceNumber: 'Q98',
    prompt: 'Iodine isotopes are used in diagnosing and treating thyroid disorders.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. The thyroid gland selectively absorbs iodine, making ${}^{131}\\text{I}$ useful in diagnosis and therapy.',
  },
  {
    index: 98,
    id: 'chem_tf_99',
    type: 'tf',
    setLabel: 'Part 2 · Group B',
    sourceNumber: 'Q99',
    prompt: 'Cobalt-60 (${}^{60}\\text{Co}$) is applied in radiation therapy for cancer.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. ${}^{60}\\text{Co}$ emits high-energy $\\gamma$ rays used to destroy targeted tumor cells.',
  },
  {
    index: 99,
    id: 'chem_tf_100',
    type: 'tf',
    setLabel: 'Part 2 · Group B',
    sourceNumber: 'Q100',
    prompt: 'Radioactive waste should be disposed of safely rather than dumped casually.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation:
      'True. Long-lived radioactive waste requires isolated, shielded, and monitored containment to protect health and ecosystems.',
  },
];
