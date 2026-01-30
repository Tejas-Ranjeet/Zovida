import StaticPageLayout from '@/components/layouts/StaticPageLayout';

const PrivacyPage = () => {
  return (
    <StaticPageLayout 
      title="Privacy Policy" 
      subtitle="Last Updated: January 24, 2026"
    >
      <div className="space-y-8">
        <section>
          <p className="lead">
            At Zovida, we take your privacy seriously. This Privacy Policy describes how we collect, use, and share your personal information when you use our services.
          </p>
        </section>

        <section>
          <h3>Information We Collect</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>Personal Information:</strong> Name, email address, and account credentials when you sign up.</li>
            <li><strong>Health Information:</strong> Medication lists, conditions, and other health data you voluntarily provide to check for interactions.</li>
            <li><strong>Usage Data:</strong> Information on how you interact with our services, device information, and log data.</li>
          </ul>
        </section>

        <section>
          <h3>How We Use Your Information</h3>
          <p>We use your information to:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Provide and maintain our Service.</li>
            <li>Notify you about changes to our Service.</li>
            <li>Provide customer support.</li>
            <li>Gather analysis or valuable information so that we can improve our Service.</li>
            <li>Monitor the usage of our Service.</li>
            <li>Detect, prevent and address technical issues.</li>
          </ul>
        </section>

        <section>
          <h3>Data Security</h3>
          <p>
            The security of your data is important to us. We use industry-standard encryption (SSL/TLS) to protect your data in transit and at rest. 
            We are HIPAA compliant and adhere to strict security protocols to safeguard your personal health information.
          </p>
        </section>

        <section>
          <h3>Third-Party Service Providers</h3>
          <p>
            We may employ third party companies and individuals to facilitate our Service ("Service Providers"), to provide the Service on our behalf, 
            to perform Service-related services or to assist us in analyzing how our Service is used. 
            These third parties have access to your Personal Data only to perform these tasks on our behalf and are obligated not to disclose or use it for any other purpose.
          </p>
        </section>

        <section>
          <h3>Your Rights</h3>
          <p>
            You have the right to access, update, or delete the information we have on you. Whenever made possible, you can access, update or request deletion of your Personal Data directly within your account settings section. 
            If you are unable to perform these actions yourself, please contact us to assist you.
          </p>
        </section>

        <section>
          <h3>Contact Us</h3>
          <p>
            If you have any questions about this Privacy Policy, please contact us at <a href="mailto:privacy@zovida.com">privacy@zovida.com</a>.
          </p>
        </section>
      </div>
    </StaticPageLayout>
  );
};

export default PrivacyPage;
