import StaticPageLayout from '@/components/layouts/StaticPageLayout';

const TermsPage = () => {
  return (
    <StaticPageLayout 
      title="Terms of Use" 
      subtitle="Last Updated: January 24, 2026"
    >
      <div className="space-y-8">
        <section>
          <p className="lead">
            Please read these Terms of Use ("Terms", "Terms of Use") carefully before using the Zovida website and mobile application (the "Service") operated by Zovida Healthcare AI ("us", "we", or "our").
          </p>
          <p>
            Your access to and use of the Service is conditioned on your acceptance of and compliance with these Terms. These Terms apply to all visitors, users, and others who access or use the Service.
          </p>
        </section>

        <section>
          <h3>1. Medical Disclaimer</h3>
          <p>
            The content provided on Zovida, including text, graphics, images, and other material, is for informational purposes only. 
            <strong>The Content is not intended to be a substitute for professional medical advice, diagnosis, or treatment.</strong> 
            Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition. 
            Never disregard professional medical advice or delay in seeking it because of something you have read on Zovida.
          </p>
        </section>

        <section>
          <h3>2. Accounts</h3>
          <p>
            When you create an account with us, you must provide us information that is accurate, complete, and current at all times. 
            Failure to do so constitutes a breach of the Terms, which may result in immediate termination of your account on our Service.
          </p>
        </section>

        <section>
          <h3>3. Intellectual Property</h3>
          <p>
            The Service and its original content, features, and functionality are and will remain the exclusive property of Zovida Healthcare AI and its licensors. 
            The Service is protected by copyright, trademark, and other laws of both the United States and foreign countries.
          </p>
        </section>

        <section>
          <h3>4. Termination</h3>
          <p>
            We may terminate or suspend access to our Service immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.
          </p>
        </section>

        <section>
          <h3>5. Changes</h3>
          <p>
            We reserve the right, at our sole discretion, to modify or replace these Terms at any time. If a revision is material we will try to provide at least 30 days notice prior to any new terms taking effect.
          </p>
        </section>

        <section>
          <h3>Contact Us</h3>
          <p>
            If you have any questions about these Terms, please contact us at <a href="mailto:legal@zovida.com">legal@zovida.com</a>.
          </p>
        </section>
      </div>
    </StaticPageLayout>
  );
};

export default TermsPage;
