import { Question } from '../types/exam';

export const MCQ_QUESTIONS: Question[] = [
  // Group A: Trickier Modified MCQs (Q1–Q25)
  {
    index: 0,
    id: 'chem_mcq_01',
    type: 'mcq',
    setLabel: 'Part 1 · Group A',
    sourceNumber: 'Q1',
    prompt:
      'Which statement best explains why a balanced chemical equation does not track changes in mass number the way a nuclear equation does?',
    options: [
      'Chemical reactions conserve charge only',
      'Electrons have negligible mass defect compared to nuclear reactions',
      'Catalysts alter nucleon counts in chemical reactions',
      'Chemical reactions violate conservation of mass',
    ],
    correctIndex: 1,
    explanation:
      'Chemical reactions only rearrange valence electrons and involve tiny energy changes ($\\Delta m \\approx 0$), leaving all nuclei and nucleon counts unchanged. Nuclear reactions transform nucleons with a measurable mass defect.',
  },
  {
    index: 1,
    id: 'chem_mcq_02',
    type: 'mcq',
    setLabel: 'Part 1 · Group A',
    sourceNumber: 'Q2',
    prompt:
      'Two isotopes of an element share the same proton count, yet one is radioactive and the other is stable. Which property is most directly responsible for this difference?',
    options: [
      'Atomic number ($Z$)',
      'Electron configuration in the valence shell',
      'Neutron-to-proton ($n/p$) ratio in the nucleus',
      'Ability to form covalent bonds',
    ],
    correctIndex: 2,
    explanation:
      'Isotopes have identical proton counts ($Z$) and electron configurations, but different neutron counts ($N$). Nuclear stability depends directly on the $n/p$ ratio relative to the belt of stability.',
  },
  {
    index: 2,
    id: 'chem_mcq_03',
    type: 'mcq',
    setLabel: 'Part 1 · Group A',
    sourceNumber: 'Q3',
    prompt:
      'In a sample containing only ${}^{35}_{17}\\text{Cl}$ and ${}^{37}_{17}\\text{Cl}$, if the average atomic mass is closer to $37$ than $35$, what must be true?',
    options: [
      '${}^{35}_{17}\\text{Cl}$ has the higher abundance',
      '${}^{37}_{17}\\text{Cl}$ has the higher abundance',
      'Both are present at $50\\%$',
      'The sample has a net negative charge',
    ],
    correctIndex: 1,
    explanation:
      'Average atomic mass is a weighted average of isotope masses: $M_{\\text{avg}} = \\sum f_i m_i$. If $M_{\\text{avg}}$ lies closer to $37$, then ${}^{37}_{17}\\text{Cl}$ must be more abundant than ${}^{35}_{17}\\text{Cl}$.',
  },
  {
    index: 3,
    id: 'chem_mcq_04',
    type: 'mcq',
    setLabel: 'Part 1 · Group A',
    sourceNumber: 'Q4',
    prompt:
      'In a mass spectrometer diagram, if the magnetic field strength is kept constant while a heavier isotope of the same charge is injected, its deflection radius compared to the lighter isotope is:',
    options: ['Smaller', 'Larger', 'Identical', 'Zero'],
    correctIndex: 1,
    explanation:
      'In a magnetic field, deflection radius follows $r = \\dfrac{mv}{qB}$. For the same charge and velocity, a heavier isotope has greater inertia and curves along a larger radius (less deflection).',
  },
  {
    index: 4,
    id: 'chem_mcq_05',
    type: 'mcq',
    setLabel: 'Part 1 · Group A',
    sourceNumber: 'Q5',
    prompt:
      'A neutral atom has $Z = 16$ and $N = 18$. Which quantity equals $34$?',
    options: [
      'Number of valence electrons',
      'Mass defect in $\\text{a.m.u.}$',
      'Nucleon number ($A$)',
      'Charge of the nucleus',
    ],
    correctIndex: 2,
    explanation:
      'The mass (nucleon) number equals total protons plus neutrons: $A = Z + N = 16 + 18 = 34$.',
  },
  {
    index: 5,
    id: 'chem_mcq_06',
    type: 'mcq',
    setLabel: 'Part 1 · Group A',
    sourceNumber: 'Q6',
    prompt:
      'Comparing ${}^{208}_{82}\\text{Pb}$ and ${}^{209}_{82}\\text{Pb}$, the difference in neutron count is:',
    options: [
      '$-1$ (fewer in ${}^{208}_{82}\\text{Pb}$)',
      '$+1$ (more in ${}^{208}_{82}\\text{Pb}$)',
      '$0$',
      '$+126$',
    ],
    correctIndex: 0,
    explanation:
      '${}^{208}_{82}\\text{Pb}$ has $N = 208 - 82 = 126$ neutrons, while ${}^{209}_{82}\\text{Pb}$ has $N = 209 - 82 = 127$ neutrons. Thus $126 - 127 = -1$.',
  },
  {
    index: 6,
    id: 'chem_mcq_07',
    type: 'mcq',
    setLabel: 'Part 1 · Group A',
    sourceNumber: 'Q7',
    prompt:
      'If a nucleus has a higher total binding energy than a second nucleus, does it automatically have higher stability?',
    options: [
      'Yes, total binding energy always sets stability',
      'No; stability depends on average binding energy per nucleon (and $n/p$ balance)',
      'Yes, if both have $Z < 20$',
      'No; only mass defect determines stability',
    ],
    correctIndex: 1,
    explanation:
      'Heavy nuclei can have a larger total binding energy simply because they contain more nucleons. True nuclear stability is compared using binding energy per nucleon ($BE/A$) together with the $n/p$ ratio.',
  },
  {
    index: 7,
    id: 'chem_mcq_08',
    type: 'mcq',
    setLabel: 'Part 1 · Group A',
    sourceNumber: 'Q8',
    prompt:
      'An atom has a calculated mass of $4.032979\\text{ a.m.u.}$ and a mass defect of $0.030379\\text{ a.m.u.}$ What is the actual measured mass?',
    options: [
      '$4.063358\\text{ a.m.u.}$',
      '$4.002600\\text{ a.m.u.}$',
      '$0.030379\\text{ a.m.u.}$',
      '$3.972221\\text{ a.m.u.}$',
    ],
    correctIndex: 1,
    explanation:
      'Mass defect is $\\Delta m = m_{\\text{calc}} - m_{\\text{actual}}$, so $m_{\\text{actual}} = 4.032979 - 0.030379 = 4.002600\\text{ a.m.u.}$',
  },
  {
    index: 8,
    id: 'chem_mcq_09',
    type: 'mcq',
    setLabel: 'Part 1 · Group A',
    sourceNumber: 'Q9',
    prompt:
      'Using $1\\text{ a.m.u.} = 931.5\\text{ MeV}$, a mass defect of $0.0029\\text{ a.m.u.}$ corresponds to a binding energy closest to:',
    options: [
      '$0.27\\text{ MeV}$',
      '$2.7\\text{ MeV}$',
      '$27\\text{ MeV}$',
      '$270\\text{ MeV}$',
    ],
    correctIndex: 1,
    explanation:
      '$BE = \\Delta m \\times 931.5 = 0.0029 \\times 931.5 \\approx 2.70\\text{ MeV}$. (Note: the source PDF split this question’s options onto page 3 under number 10.)',
  },
  {
    index: 9,
    id: 'chem_mcq_10',
    type: 'mcq',
    setLabel: 'Part 1 · Group A',
    sourceNumber: 'Q11',
    prompt:
      'For a nuclide with $Z = 36$ and $N = 48$, its total nuclear binding energy at $8.6\\text{ MeV/nucleon}$ is:',
    options: [
      '$309.6\\text{ MeV}$',
      '$412.8\\text{ MeV}$',
      '$722.4\\text{ MeV}$',
      '$840.0\\text{ MeV}$',
    ],
    correctIndex: 2,
    explanation:
      'Total nucleons $A = Z + N = 36 + 48 = 84$. Total binding energy $= 84 \\times 8.6 = 722.4\\text{ MeV}$.',
  },
  {
    index: 10,
    id: 'chem_mcq_11',
    type: 'mcq',
    setLabel: 'Part 1 · Group A',
    sourceNumber: 'Q12',
    prompt:
      'Which radiation type is least deflected by a magnetic field and has the lowest ionizing power among $\\alpha$, $\\beta$, and $\\gamma$?',
    options: [
      'Alpha ($\\alpha$)',
      'Beta ($\\beta$)',
      'Gamma ($\\gamma$)',
      'Positron ($\\beta^+$)',
    ],
    correctIndex: 2,
    explanation:
      'Gamma ($\\gamma$) rays are uncharged electromagnetic waves, so they pass undeflected through magnetic fields and have the lowest ionizing power (and highest penetrating power).',
  },
  {
    index: 11,
    id: 'chem_mcq_12',
    type: 'mcq',
    setLabel: 'Part 1 · Group A',
    sourceNumber: 'Q13',
    prompt:
      'A student claims $\\alpha$ particles travel faster than $\\gamma$ rays because they are emitted from heavy nuclei. What is the correct speed ordering?',
    options: [
      '$\\alpha > \\beta > \\gamma$',
      '$\\beta > \\alpha > \\gamma$',
      '$\\gamma > \\beta > \\alpha$',
      '$\\gamma = \\beta > \\alpha$',
    ],
    correctIndex: 2,
    explanation:
      'Gamma rays travel at the speed of light ($c$), beta particles move at a high fraction of $c$, and heavy alpha particles are the slowest: $\\gamma > \\beta > \\alpha$. (Corrected from the PDF answer-key numbering shift.)',
  },
  {
    index: 12,
    id: 'chem_mcq_13',
    type: 'mcq',
    setLabel: 'Part 1 · Group A',
    sourceNumber: 'Q14',
    prompt:
      'If a nuclide undergoes pure gamma emission, which pair correctly describes $(\\Delta A, \\Delta Z)$?',
    options: ['$(0, 0)$', '$(-4, -2)$', '$(0, +1)$', '$(0, -1)$'],
    correctIndex: 0,
    explanation:
      'Gamma emission releases excess nuclear energy as a photon (${}^{0}_{0}\\gamma$) without changing proton or neutron count, so $(\\Delta A, \\Delta Z) = (0, 0)$. (Corrected from the PDF answer-key numbering shift.)',
  },
  {
    index: 13,
    id: 'chem_mcq_14',
    type: 'mcq',
    setLabel: 'Part 1 · Group A',
    sourceNumber: 'Q15',
    prompt:
      'A nucleus with an $n/p$ ratio above the stability belt most typically restores stability by:',
    options: [
      'Emitting an alpha particle (${}^{4}_{2}\\text{He}$)',
      'Emitting a beta ($\\beta^-$) particle',
      'Emitting a positron ($\\beta^+$)',
      'Capturing an alpha particle',
    ],
    correctIndex: 1,
    explanation:
      'Above the stability belt there are too many neutrons. Beta-minus decay converts a neutron into a proton: ${}^{1}_{0}\\text{n} \\rightarrow {}^{1}_{1}\\text{p} + {}^{0}_{-1}\\text{e}$, lowering the $n/p$ ratio.',
  },
  {
    index: 14,
    id: 'chem_mcq_15',
    type: 'mcq',
    setLabel: 'Part 1 · Group A',
    sourceNumber: 'Q16',
    prompt:
      'In the decay ${}^{A}_{Z}\\text{X} \\rightarrow {}^{A}_{Z-1}\\text{Y} + \\text{particle}$, which process is not consistent with the transformation?',
    options: [
      'Positron emission (${}^{0}_{+1}\\text{e}$)',
      'Electron capture (${}^{0}_{-1}\\text{e}$ absorbed)',
      'Beta ($\\beta^-$) emission (${}^{0}_{-1}\\text{e}$ emitted)',
      'Both (A) and (B) are consistent',
    ],
    correctIndex: 2,
    explanation:
      'Here $Z$ decreases by $1$ while $A$ stays constant, matching positron emission or electron capture. Beta-minus ($\\beta^-$) emission increases $Z$ to $Z + 1$.',
  },
  {
    index: 15,
    id: 'chem_mcq_16',
    type: 'mcq',
    setLabel: 'Part 1 · Group A',
    sourceNumber: 'Q17',
    prompt:
      'Starting from ${}^{238}_{92}\\text{X}$, emitting three alpha ($\\alpha$) particles and two beta ($\\beta^-$) particles yields:',
    options: [
      '${}^{226}_{88}\\text{X}$',
      '${}^{226}_{90}\\text{X}$',
      '${}^{236}_{92}\\text{X}$',
      '${}^{226}_{86}\\text{X}$',
    ],
    correctIndex: 0,
    explanation:
      'Mass number: $A = 238 - 3(4) = 226$. Atomic number: $Z = 92 - 3(2) + 2(1) = 88$. Thus the daughter nuclide is ${}^{226}_{88}\\text{X}$. (Corrected from the PDF answer-key numbering shift.)',
  },
  {
    index: 16,
    id: 'chem_mcq_17',
    type: 'mcq',
    setLabel: 'Part 1 · Group A',
    sourceNumber: 'Q18',
    prompt:
      'During electron capture, a proton inside the nucleus is converted into a neutron by absorbing:',
    options: [
      'A positron',
      'An orbital electron',
      'A fast neutron',
      'An alpha particle',
    ],
    correctIndex: 1,
    explanation:
      'Electron capture pulls an inner orbital electron into the nucleus: ${}^{1}_{1}\\text{p} + {}^{0}_{-1}\\text{e} \\rightarrow {}^{1}_{0}\\text{n}$.',
  },
  {
    index: 17,
    id: 'chem_mcq_18',
    type: 'mcq',
    setLabel: 'Part 1 · Group A',
    sourceNumber: 'Q19',
    prompt:
      'Which nuclear change converts ${}^{27}_{13}\\text{Al}$ into ${}^{30}_{15}\\text{P}$ plus a neutron (${}^{1}_{0}\\text{n}$)?',
    options: [
      'Slow neutron capture',
      'Alpha bombardment',
      'Positron emission',
      'Gamma absorption',
    ],
    correctIndex: 1,
    explanation:
      'Balance mass and charge: ${}^{27}_{13}\\text{Al} + {}^{4}_{2}\\text{He} \\rightarrow {}^{30}_{15}\\text{P} + {}^{1}_{0}\\text{n}$. The missing projectile has $A = 4$ and $Z = 2$ (an alpha particle).',
  },
  {
    index: 18,
    id: 'chem_mcq_19',
    type: 'mcq',
    setLabel: 'Part 1 · Group A',
    sourceNumber: 'Q20',
    prompt:
      'Why are neutrons often favored as projectiles in artificial nuclear reactions compared to charged particles?',
    options: [
      'They have greater mass than $\\alpha$ particles',
      'They experience no electrostatic repulsion from the nucleus',
      'They always travel at the speed of light',
      'They are absorbed by electrons before reaching the target',
    ],
    correctIndex: 1,
    explanation:
      'Because neutrons carry zero electric charge, they are not repelled by the positively charged target nucleus even at low kinetic energies.',
  },
  {
    index: 19,
    id: 'chem_mcq_20',
    type: 'mcq',
    setLabel: 'Part 1 · Group A',
    sourceNumber: 'Q21',
    prompt:
      'In a nuclear fission reactor, if control rods are fully inserted, the immediate effect is to:',
    options: [
      'Increase moderator temperature',
      'Absorb excess neutrons and shut down/slow the chain reaction',
      'Convert ${}^{238}\\text{U}$ into ${}^{235}\\text{U}$',
      'Increase the speed of fast neutrons',
    ],
    correctIndex: 1,
    explanation:
      'Control rods (cadmium or boron) absorb free neutrons, reducing neutron multiplication and slowing or halting the fission chain reaction.',
  },
  {
    index: 20,
    id: 'chem_mcq_21',
    type: 'mcq',
    setLabel: 'Part 1 · Group A',
    sourceNumber: 'Q22',
    prompt: 'Which pairing of reactor component and material is incorrect?',
    options: [
      'Control rods — Cadmium or Boron',
      'Moderator — Graphite or heavy water ($\\text{D}_2\\text{O}$)',
      'Protective shield — Lead / thick barrier',
      'Control rods — Pure aluminum',
    ],
    correctIndex: 3,
    explanation:
      'Pure aluminum is not a neutron-absorbing control rod material; reactors use cadmium, boron, or boron carbide rods. (Corrected from the PDF answer-key numbering shift.)',
  },
  {
    index: 21,
    id: 'chem_mcq_22',
    type: 'mcq',
    setLabel: 'Part 1 · Group A',
    sourceNumber: 'Q23',
    prompt:
      'Typical enriched uranium fuel rods in a fission reactor contain roughly what fraction of ${}^{235}\\text{U}$?',
    options: ['$96\\text{--}97\\%$', '$3\\text{--}4\\%$', '$50\\text{--}60\\%$', '$0.1\\%$'],
    correctIndex: 1,
    explanation:
      'Commercial reactor-grade uranium is enriched to roughly $3\\text{--}4\\%$ ${}^{235}\\text{U}$ (weapons-grade exceeds $90\\%$).',
  },
  {
    index: 22,
    id: 'chem_mcq_23',
    type: 'mcq',
    setLabel: 'Part 1 · Group A',
    sourceNumber: 'Q24',
    prompt:
      'Which statement contrasts a fission bomb and a hydrogen (fusion) bomb accurately?',
    options: [
      'Both rely exclusively on splitting ${}^{235}\\text{U}$',
      'Fusion bombs typically release far greater energy than fission bombs',
      'Fission bombs use deuterium–tritium fuel',
      'Fusion reactions are controlled by cadmium rods in reactors',
    ],
    correctIndex: 1,
    explanation:
      'Thermonuclear (fusion) reactions convert a larger fraction of mass into energy than fission, releasing far more energy overall.',
  },
  {
    index: 23,
    id: 'chem_mcq_24',
    type: 'mcq',
    setLabel: 'Part 1 · Group A',
    sourceNumber: 'Q25',
    prompt:
      'Under the inverse-square law, if you double your distance from a point radiation source, the radiation intensity becomes:',
    options: [
      'Half as strong',
      'One-fourth as strong',
      'Twice as strong',
      'Four times as strong',
    ],
    correctIndex: 1,
    explanation:
      'By the inverse-square law, $I \\propto \\dfrac{1}{d^2}$. Doubling distance ($2d$) gives $\\dfrac{1}{2^2} = \\dfrac{1}{4}$ the original intensity.',
  },
  {
    index: 24,
    id: 'chem_mcq_25',
    type: 'mcq',
    setLabel: 'Part 1 · Group A',
    sourceNumber: 'Q26',
    prompt: 'Which medical radioisotope pairing is mismatched?',
    options: [
      'Phosphorus-32 (${}^{32}\\text{P}$) — leukemia / blood cancer',
      'Iodine (${}^{131}\\text{I}$) — thyroid diagnosis/treatment',
      'Cobalt-60 (${}^{60}\\text{Co}$) — radiation cancer therapy',
      "Carbon-14 (${}^{14}\\text{C}$) — dating Earth's age",
    ],
    correctIndex: 3,
    explanation:
      'Carbon-14 (${}^{14}\\text{C}$) dates organic remains and fossils, not Earth’s age. Geological rock/Earth dating uses long-lived ${}^{238}\\text{U}$.',
  },

  // Group B: Normal / Reframed MCQs (Q26–Q50)
  {
    index: 25,
    id: 'chem_mcq_26',
    type: 'mcq',
    setLabel: 'Part 1 · Group B',
    sourceNumber: 'Q26',
    prompt:
      'Which subatomic particles mainly participate in ordinary chemical bonding?',
    options: ['Protons', 'Neutrons', 'Electrons', 'Nucleons'],
    correctIndex: 2,
    explanation:
      'Ordinary chemical reactions and bonding involve sharing or transferring valence electrons outside the nucleus.',
  },
  {
    index: 26,
    id: 'chem_mcq_27',
    type: 'mcq',
    setLabel: 'Part 1 · Group B',
    sourceNumber: 'Q27',
    prompt:
      'Which term refers to the total number of protons plus neutrons in a nucleus?',
    options: [
      'Atomic number ($Z$)',
      'Mass number (nucleon number, $A$)',
      'Valence number',
      'Isotopic ratio',
    ],
    correctIndex: 1,
    explanation:
      'Mass number (or nucleon number) is $A = Z + N$, the total count of protons and neutrons in the nucleus.',
  },
  {
    index: 27,
    id: 'chem_mcq_28',
    type: 'mcq',
    setLabel: 'Part 1 · Group B',
    sourceNumber: 'Q28',
    prompt: 'Which hydrogen isotope contains no neutrons?',
    options: [
      'Deuterium (${}^{2}_{1}\\text{H}$)',
      'Tritium (${}^{3}_{1}\\text{H}$)',
      'Protium (${}^{1}_{1}\\text{H}$)',
      'Heavy hydrogen ion',
    ],
    correctIndex: 2,
    explanation:
      'Protium (${}^{1}_{1}\\text{H}$) consists of $1$ proton and $0$ neutrons.',
  },
  {
    index: 28,
    id: 'chem_mcq_29',
    type: 'mcq',
    setLabel: 'Part 1 · Group B',
    sourceNumber: 'Q29',
    prompt: 'Heavy water ($\\text{D}_2\\text{O}$) is commonly associated with which hydrogen isotope?',
    options: ['Protium', 'Deuterium', 'Tritium', 'Helium-4'],
    correctIndex: 1,
    explanation:
      'Heavy water ($\\text{D}_2\\text{O}$) contains deuterium (${}^{2}_{1}\\text{H}$), which has $1$ proton and $1$ neutron.',
  },
  {
    index: 29,
    id: 'chem_mcq_30',
    type: 'mcq',
    setLabel: 'Part 1 · Group B',
    sourceNumber: 'Q30',
    prompt: 'Which instrument separates isotopes based on mass differences?',
    options: ['Calorimeter', 'Hydrometer', 'Mass spectrometer', 'Barometer'],
    correctIndex: 2,
    explanation:
      'A mass spectrometer ionizes atoms and separates isotopes by their mass-to-charge ratio ($m/z$) in electric and magnetic fields.',
  },
  {
    index: 30,
    id: 'chem_mcq_31',
    type: 'mcq',
    setLabel: 'Part 1 · Group B',
    sourceNumber: 'Q31',
    prompt: 'In ${}^{235}_{92}\\text{U}$, how many neutrons are present?',
    options: ['$92$', '$142$', '$143$', '$235$'],
    correctIndex: 2,
    explanation:
      'Neutron count $N = A - Z = 235 - 92 = 143$.',
  },
  {
    index: 31,
    id: 'chem_mcq_32',
    type: 'mcq',
    setLabel: 'Part 1 · Group B',
    sourceNumber: 'Q32',
    prompt:
      'Converting stable ${}^{59}_{27}\\text{Co}$ into radioactive ${}^{60}_{27}\\text{Co}$ in a reactor typically involves bombardment with:',
    options: [
      'Slow neutrons (${}^{1}_{0}\\text{n}$)',
      'Alpha particles (${}^{4}_{2}\\text{He}$)',
      'Positrons (${}^{0}_{+1}\\text{e}$)',
      'Electrons (${}^{0}_{-1}\\text{e}$)',
    ],
    correctIndex: 0,
    explanation:
      '${}^{59}_{27}\\text{Co} + {}^{1}_{0}\\text{n} \\rightarrow {}^{60}_{27}\\text{Co} + \\gamma$. The atomic number stays $27$ while mass number rises by $1$.',
  },
  {
    index: 32,
    id: 'chem_mcq_33',
    type: 'mcq',
    setLabel: 'Part 1 · Group B',
    sourceNumber: 'Q33',
    prompt: 'Nuclear binding energy is best defined as the energy that:',
    options: [
      'Keeps orbital electrons bound to atoms',
      'Holds nucleons together in the nucleus',
      'Ionizes surrounding gas molecules',
      'Powers chemical catalysts',
    ],
    correctIndex: 1,
    explanation:
      'Nuclear binding energy is the energy equivalent of the mass defect that binds protons and neutrons together inside the nucleus.',
  },
  {
    index: 33,
    id: 'chem_mcq_34',
    type: 'mcq',
    setLabel: 'Part 1 · Group B',
    sourceNumber: 'Q34',
    prompt: "Einstein's mass–energy relation is written as:",
    options: ['$E = m/c^2$', '$E = mc^2$', '$m = Ec$', '$E = 2mc$'],
    correctIndex: 1,
    explanation:
      'Energy equals mass multiplied by the square of the speed of light: $E = mc^2$ (or $\\Delta E = \\Delta m \\, c^2$).',
  },
  {
    index: 34,
    id: 'chem_mcq_35',
    type: 'mcq',
    setLabel: 'Part 1 · Group B',
    sourceNumber: 'Q35',
    prompt: 'Which particle consists of $2$ protons and $2$ neutrons?',
    options: [
      'Beta particle',
      'Positron',
      'Alpha particle (${}^{4}_{2}\\text{He}$)',
      'Neutron',
    ],
    correctIndex: 2,
    explanation:
      'An alpha particle is identical to a helium-4 nucleus (${}^{4}_{2}\\text{He}$): $2$ protons and $2$ neutrons.',
  },
  {
    index: 35,
    id: 'chem_mcq_36',
    type: 'mcq',
    setLabel: 'Part 1 · Group B',
    sourceNumber: 'Q36',
    prompt:
      'Which emission has the same mass as an electron but a positive charge?',
    options: ['Alpha', 'Beta ($\\beta^-$)', 'Positron (${}^{0}_{+1}\\text{e}$)', 'Gamma'],
    correctIndex: 2,
    explanation:
      'A positron ($\\beta^+$ or ${}^{0}_{+1}\\text{e}$) is the antiparticle of the electron: identical mass, opposite ($+1$) charge.',
  },
  {
    index: 36,
    id: 'chem_mcq_37',
    type: 'mcq',
    setLabel: 'Part 1 · Group B',
    sourceNumber: 'Q37',
    prompt: 'Who is credited with discovering radioactivity?',
    options: [
      'Marie Curie',
      'Henri Becquerel',
      'Ernest Rutherford',
      'James Chadwick',
    ],
    correctIndex: 1,
    explanation:
      'Henri Becquerel discovered spontaneous radioactivity in 1896 when uranium salts fogged a wrapped photographic plate.',
  },
  {
    index: 37,
    id: 'chem_mcq_38',
    type: 'mcq',
    setLabel: 'Part 1 · Group B',
    sourceNumber: 'Q38',
    prompt: 'Which radiation has the greatest penetrating power?',
    options: ['Alpha', 'Beta', 'Gamma', 'Both alpha and beta equally'],
    correctIndex: 2,
    explanation:
      'Gamma ($\\gamma$) rays carry no mass or charge and require thick lead or concrete to attenuate significantly.',
  },
  {
    index: 38,
    id: 'chem_mcq_39',
    type: 'mcq',
    setLabel: 'Part 1 · Group B',
    sourceNumber: 'Q39',
    prompt: 'A thin sheet of paper is usually enough to stop:',
    options: ['Gamma rays', 'High-energy X-rays', 'Alpha particles', 'Neutrons'],
    correctIndex: 2,
    explanation:
      'Alpha particles are heavy and doubly charged (${}^{4}_{2}\\text{He}$), so they lose energy rapidly and are stopped by paper or outer skin.',
  },
  {
    index: 39,
    id: 'chem_mcq_40',
    type: 'mcq',
    setLabel: 'Part 1 · Group B',
    sourceNumber: 'Q40',
    prompt: 'During beta ($\\beta^-$) decay, the atomic number of the nucleus:',
    options: ['Increases by $1$', 'Decreases by $1$', 'Decreases by $2$', 'Stays unchanged'],
    correctIndex: 0,
    explanation:
      'In $\\beta^-$ decay, ${}^{1}_{0}\\text{n} \\rightarrow {}^{1}_{1}\\text{p} + {}^{0}_{-1}\\text{e}$, so $Z$ increases by $1$ and $A$ stays unchanged.',
  },
  {
    index: 40,
    id: 'chem_mcq_41',
    type: 'mcq',
    setLabel: 'Part 1 · Group B',
    sourceNumber: 'Q41',
    prompt: 'During alpha decay, the mass number decreases by:',
    options: ['$1$', '$2$', '$4$', '$6$'],
    correctIndex: 2,
    explanation:
      'Emitting an alpha particle (${}^{4}_{2}\\text{He}$) reduces mass number $A$ by $4$ and atomic number $Z$ by $2$.',
  },
  {
    index: 41,
    id: 'chem_mcq_42',
    type: 'mcq',
    setLabel: 'Part 1 · Group B',
    sourceNumber: 'Q42',
    prompt:
      'Inside a nucleus, a neutron can be viewed as transforming into a proton plus:',
    options: [
      'A positron',
      'A beta particle (electron)',
      'An alpha particle',
      'A deuteron',
    ],
    correctIndex: 1,
    explanation:
      'Beta-minus emission follows ${}^{1}_{0}\\text{n} \\rightarrow {}^{1}_{1}\\text{p} + {}^{0}_{-1}\\text{e}$.',
  },
  {
    index: 42,
    id: 'chem_mcq_43',
    type: 'mcq',
    setLabel: 'Part 1 · Group B',
    sourceNumber: 'Q43',
    prompt:
      'Which isotope is commonly used to estimate the age of ancient organic remains/fossils?',
    options: ['${}^{238}\\text{U}$', '${}^{14}\\text{C}$', '${}^{23}\\text{Na}$', '${}^{60}\\text{Co}$'],
    correctIndex: 1,
    explanation:
      'Radiocarbon dating uses ${}^{14}\\text{C}$ ($t_{1/2} \\approx 5730\\text{ years}$) to date once-living organic materials.',
  },
  {
    index: 43,
    id: 'chem_mcq_44',
    type: 'mcq',
    setLabel: 'Part 1 · Group B',
    sourceNumber: 'Q44',
    prompt: 'Which isotope is standard for dating very old rocks and the age of Earth?',
    options: ['${}^{14}\\text{C}$', '${}^{12}\\text{C}$', '${}^{238}\\text{U}$', '${}^{99}\\text{Tc}$'],
    correctIndex: 2,
    explanation:
      '${}^{238}\\text{U}$ has a half-life of about $4.5 \\times 10^9\\text{ years}$, making it suitable for geological rock and Earth dating.',
  },
  {
    index: 44,
    id: 'chem_mcq_45',
    type: 'mcq',
    setLabel: 'Part 1 · Group B',
    sourceNumber: 'Q45',
    prompt: 'Half-life ($t_{1/2}$) is the time needed for:',
    options: [
      'All nuclei to decay',
      'Half of a radioactive sample to decay',
      'Temperature to drop by half',
      'Mass number to halve',
    ],
    correctIndex: 1,
    explanation:
      'Half-life is the constant time interval required for half of the undecayed radioactive nuclei in a sample to decay.',
  },
  {
    index: 45,
    id: 'chem_mcq_46',
    type: 'mcq',
    setLabel: 'Part 1 · Group B',
    sourceNumber: 'Q46',
    prompt: 'Which process is an artificial nuclear reaction?',
    options: [
      'Spontaneous alpha decay',
      'Bombardment of ${}^{27}\\text{Al}$ with neutrons',
      'Natural beta decay',
      'Spontaneous gamma emission',
    ],
    correctIndex: 1,
    explanation:
      'Artificial transmutation occurs when a target nucleus (like ${}^{27}_{13}\\text{Al}$) is deliberately bombarded with projectiles such as neutrons or alpha particles.',
  },
  {
    index: 46,
    id: 'chem_mcq_47',
    type: 'mcq',
    setLabel: 'Part 1 · Group B',
    sourceNumber: 'Q47',
    prompt: 'A nuclear power reactor generates heat primarily through:',
    options: [
      'Controlled nuclear fission',
      'Acid–base neutralization',
      'Hydrocarbon combustion',
      'Chemical electrolysis',
    ],
    correctIndex: 0,
    explanation:
      'Commercial nuclear power stations release thermal energy via a controlled, self-sustaining fission chain reaction of ${}^{235}\\text{U}$.',
  },
  {
    index: 47,
    id: 'chem_mcq_48',
    type: 'mcq',
    setLabel: 'Part 1 · Group B',
    sourceNumber: 'Q48',
    prompt: 'What is the main job of a moderator in a thermal fission reactor?',
    options: [
      'Absorb all neutrons',
      'Slow down fast neutrons',
      'Shield workers from gamma rays',
      'Store spent fuel',
    ],
    correctIndex: 1,
    explanation:
      'Moderators (graphite, water, or heavy water $\\text{D}_2\\text{O}$) slow fast fission neutrons to thermal speeds so they trigger ${}^{235}\\text{U}$ fission efficiently.',
  },
  {
    index: 48,
    id: 'chem_mcq_49',
    type: 'mcq',
    setLabel: 'Part 1 · Group B',
    sourceNumber: 'Q49',
    prompt: 'Which substance is commonly used as a liquid-metal coolant in certain reactors?',
    options: ['Molten sodium', 'Cadmium', 'Boron carbide', 'Lead shot'],
    correctIndex: 0,
    explanation:
      'Molten sodium has high thermal conductivity and transfers heat efficiently from the reactor core.',
  },
  {
    index: 49,
    id: 'chem_mcq_50',
    type: 'mcq',
    setLabel: 'Part 1 · Group B',
    sourceNumber: 'Q50',
    prompt: 'Which isotope is widely used in medical imaging (such as bone scans)?',
    options: ['Technetium-99 (${}^{99}\\text{Tc}$)', 'Uranium-238', 'Hydrogen-1', 'Neon-22'],
    correctIndex: 0,
    explanation:
      'Technetium-99m (${}^{99\\text{m}}\\text{Tc}$) is the most widely used diagnostic gamma emitter for medical imaging and bone scans.',
  },
];
