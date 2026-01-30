import StaticPageLayout from '@/components/layouts/StaticPageLayout';

const ExpertsPage = () => {
  const experts = [
    {
      name: "Dr. Sarah Chen, MD",
      role: "Chief Medical Officer",
      specialty: "Internal Medicine & Clinical Informatics",
      bio: "Dr. Chen leads Zovida's clinical strategy, ensuring our AI models align with the latest medical guidelines. Former Director of Informatics at Stanford Medicine."
    },
    {
      name: "Dr. James Wilson, PharmD",
      role: "Head of Pharmacy",
      specialty: "Clinical Pharmacology",
      bio: "With over 15 years in clinical pharmacy, Dr. Wilson oversees our drug interaction database and safety protocols."
    },
    {
      name: "Dr. Emily Rodriguez, PhD",
      role: "Lead AI Research Scientist",
      specialty: "Computational Biology",
      bio: "Dr. Rodriguez specializes in applying machine learning to predict adverse drug events and personalize medication safety."
    },
    {
      name: "Dr. Michael Chang, MD",
      role: "Pediatric Advisor",
      specialty: "Pediatrics",
      bio: "Ensuring our safety checks are optimized for children's unique physiological needs and dosing requirements."
    }
  ];

  return (
    <StaticPageLayout 
      title="Medical Experts" 
      subtitle="Meet the clinical team behind Zovida's safety engine."
    >
      <div className="space-y-12">
        <section>
          <p className="lead">
            Zovida combines advanced AI with human expertise. Our Medical Advisory Board reviews our algorithms, content, and safety protocols to ensure the highest standards of accuracy and clinical relevance.
          </p>
        </section>

        <section className="not-prose grid md:grid-cols-2 gap-8">
          {experts.map((expert, index) => (
            <div key={index} className="flex gap-4 p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex-shrink-0">
                <div className="w-16 h-16 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-xl font-bold text-slate-500">
                  {expert.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{expert.name}</h3>
                <div className="flex items-center gap-2 mb-2">
                  <span className="inline-flex items-center rounded-full border border-slate-200 px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 text-foreground">
                    {expert.role}
                  </span>
                </div>
                <p className="text-sm font-medium text-primary mb-2">{expert.specialty}</p>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {expert.bio}
                </p>
              </div>
            </div>
          ))}
        </section>

        <section>
          <h3>Review Process</h3>
          <p>
            Every major update to our safety engine undergoes a rigorous review process:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>Clinical Validation:</strong> Our experts test new interaction rules against real-world case studies.</li>
            <li><strong>Evidence Review:</strong> We continuously update our database based on the latest FDA warnings and clinical literature.</li>
            <li><strong>User Safety Monitoring:</strong> We track anonymized safety flags to identify emerging trends and potential risks.</li>
          </ul>
        </section>
      </div>
    </StaticPageLayout>
  );
};

export default ExpertsPage;
