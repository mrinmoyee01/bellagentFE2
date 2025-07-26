export const USER_ROLES = {
    ADMIN: 'admin',
    MANAGER: 'manager',
    SUBSCRIBER: 'subscriber',
} as const;

export type typeUserRole = typeof USER_ROLES[keyof typeof USER_ROLES];

export const themeColor = '#a855f7';

export const channelOptions = [
    {
        label: 'WhatsApp',
        value: 'whatsapp',
        icon: <img src="/images/icons/whatsapp-icon.svg" alt="WhatsApp" className="w-5 h-auto" />,
    },
    {
        label: 'Facebook',
        value: 'facebook',
        icon: <img src="/images/icons/facebook-icon.svg" alt="Facebook" className="w-5 h-auto" />,
    },
    {
        label: 'Messenger',
        value: 'messenger',
        icon: <img src="/images/icons/messenger-icon.svg" alt="Messenger" className="w-5 h-auto" />,
    },
    {
        label: 'Instagram',
        value: 'instagram',
        icon: <img src="/images/icons/instagram-icon.svg" alt="Instagram" className="w-5 h-auto" />,
    },
    {
        label: 'Gmail',
        value: 'gmail',
        icon: <img src="/images/icons/gmail-icon.svg" alt="Gmail" className="w-5 h-auto" />,
    },
    {
        label: 'Website Chatbot',
        value: 'website_chatbot',
        icon: <img src="/images/icons/chatbot-icon.svg" alt="Website Chatbot" className="w-5 h-auto" />,
    },
];


export const predefinedCustomChannels = [
    {
        label: 'Facebook',
        value: 'facebook',
        type: 'custom',
        icon: '/images/icons/facebook-icon.svg',
        onClick: () => console.log('Handle Facebook connection'),
        status: false, // 🔴 not connected by default
    },
    {
        label: 'Messenger',
        value: 'messenger',
        type: 'custom',
        icon: '/images/icons/messenger-icon.svg',
        onClick: () => console.log('Handle Messenger connection'),
        status: false,
    },
    {
        label: 'Instagram',
        value: 'instagram',
        type: 'custom',
        icon: '/images/icons/instagram-icon.svg',
        onClick: () => console.log('Handle Instagram connection'),
        status: false,
    },
    {
        label: 'Website Chatbot',
        value: 'website_chatbot',
        type: 'custom',
        icon: '/images/icons/chatbot-icon.svg',
        onClick: () => console.log('Handle Website Chatbot setup'),
        status: false,
    },
];

export const NODE_STATUS = {
    COMPLETED: 'COMPLETED',
    PENDING: 'PENDING',
    RUNNING: 'RUNNING',
    FAILED: 'FAILED',
}




export const userFieldsInCrm = {
    hubspot: [
        { label: 'First Name', value: 'first_name', fieldType: 'string' },
        { label: 'Last Name', value: 'last_name', fieldType: 'string' },
        { label: 'Email', value: 'email', fieldType: 'string' },
        { label: 'Phone', value: 'phone', fieldType: 'integer' },
        { label: 'Salutation', value: 'salutation', fieldType: 'string' },
        { label: 'Company', value: 'company', fieldType: 'string' },
        { label: 'Twitter Handle', value: 'twitter', fieldType: 'string' },
        { label: 'Fax', value: 'fax', fieldType: 'integer' },
        { label: 'Address', value: 'address', fieldType: 'string' },
        { label: 'City', value: 'city', fieldType: 'string' },
        { label: 'ZIP/Postal Code', value: 'mailing_postal_code', fieldType: 'integer' },
        { label: 'State/Region', value: 'state', fieldType: 'string' },
        { label: 'Country', value: 'country', fieldType: 'string' },
        { label: 'Website', value: 'website', fieldType: 'string' },
        { label: 'Company Size', value: 'company_size', fieldType: 'integer' },
        { label: 'Degree', value: 'degree', fieldType: 'string' },
        { label: 'Gender', value: 'gender', fieldType: 'string' },
        { label: 'Job Function', value: 'job_function', fieldType: 'string' },
        { label: 'Field of Study', value: 'field_of_study', fieldType: 'string' },
        { label: 'Marital Status', value: 'maritial_status', fieldType: 'string' },
        { label: 'Relationship Status', value: 'relationship_status', fieldType: 'string' },
        { label: 'Military Status', value: 'military_status', fieldType: 'string' },
        { label: 'School', value: 'school', fieldType: 'string' },
        { label: 'Job Title', value: 'job_title', fieldType: 'string' },
    ],

    salesforce: [
        { label: 'Last Name', value: 'last_name', fieldType: 'string' },
        { label: 'First Name', value: 'first_name', fieldType: 'string' },
        { label: 'Phone', value: 'phone', fieldType: 'integer' },
        { label: 'Email', value: 'email', fieldType: 'string' },
        { label: 'Other City', value: 'other_city', fieldType: 'string' },
        { label: 'Other State', value: 'other_state', fieldType: 'string' },
        { label: 'Other Postal Code', value: 'other_postal_code', fieldType: 'integer' },
        { label: 'Other Country', value: 'other_country', fieldType: 'string' },
        { label: 'Mailing Street', value: 'mailing_city', fieldType: 'string' },
        { label: 'Mailing State', value: 'maiiling_state', fieldType: 'string' },
        { label: 'Mailing City', value: 'mailing_city', fieldType: 'string' },
        { label: 'Mailing Postal Code', value: 'mailing_postal_code', fieldType: 'integer' },
        { label: 'Mailing Country', value: 'mailing_country', fieldType: 'string' },
        { label: 'Fax', value: 'fax', fieldType: 'integer' },
        { label: 'Mobile Phone', value: 'phone', fieldType: 'integer' },
        { label: 'Home Phone', value: 'phone', fieldType: 'integer' },
        { label: 'Other Phone', value: 'phone', fieldType: 'integer' },
        { label: 'Job Title', value: 'title', fieldType: 'string' },
        { label: 'Department', value: 'department', fieldType: 'string' },
        { label: 'Photo URL', value: 'photo_url', fieldType: 'string' },
        { label: 'Other Street', value: 'other_street', fieldType: 'string' },
        { label: 'Salutation', value: 'salutation', fieldType: 'string' },
    ],

    ['zoho-crm']: [
        { label: 'First Name', value: 'first_name', fieldType: 'string' },
        { label: 'Last Name', value: 'last_name', fieldType: 'string' },
        { label: 'Email', value: 'email', fieldType: 'string' },
        { label: 'Phone', value: 'phone', fieldType: 'integer' },
        { label: 'Record ID', value: 'id', fieldType: 'integer' },
        { label: 'Title', value: 'title', fieldType: 'string' },
        { label: 'Department', value: 'department', fieldType: 'string' },
        { label: 'Fax', value: 'fax', fieldType: 'integer' },
        { label: 'Mobile', value: 'phone', fieldType: 'integer' },
        { label: 'Twitter', value: 'twitter', fieldType: 'string' },
        { label: 'Mailing Street', value: 'mailing_street', fieldType: 'string' },
        { label: 'Mailing City', value: 'mailing_city', fieldType: 'string' },
        { label: 'Mailing State', value: 'maiiling_state', fieldType: 'string' },
        { label: 'Mailing ZIP', value: 'mailing_postal_code', fieldType: 'integer' },
        { label: 'Mailing Country', value: 'mailing_country', fieldType: 'string' },
        { label: 'Other Street', value: 'other_street', fieldType: 'string' },
        { label: 'Other City', value: 'other_city', fieldType: 'string' },
        { label: 'Other State', value: 'other_state', fieldType: 'string' },
        { label: 'Other ZIP', value: 'other_postal_code', fieldType: 'integer' },
        { label: 'Other Country', value: 'other_country', fieldType: 'string' },
        { label: 'Description', value: 'description', fieldType: 'integer' },
        { label: 'Skype ID', value: 'skype_id', fieldType: 'string' },
        { label: 'Salutation', value: 'salutation', fieldType: 'string' },
        { label: 'Lead Source', value: 'lead_source', fieldType: 'string' },
    ]
};

export const companyFieldsInCrm = {
    hubspot: [
        { label: 'About Us', value: 'about_us', fieldType: 'integer' },
        { label: 'Total Money Raised', value: 'total_money_raised', fieldType: 'integer' },
        { label: 'Number of Associated Contacts', value: 'num_associated_contacts', fieldType: 'integer' },
        { label: 'Total Revenue', value: 'total_revenue', fieldType: 'integer' },
        { label: 'Twitter Handle', value: 'twitter_handle', fieldType: 'string' },
        { label: 'Twitter Bio', value: 'twitter_bio', fieldType: 'string' },
        { label: 'Facebook URL', value: 'facebook_url', fieldType: 'string' },
        { label: 'Facebook Fans', value: 'facebook_fans', fieldType: 'integer' },
        { label: 'LinkedIn URL', value: 'linkedin_url', fieldType: 'string' },
        { label: 'LinkedIn Bio', value: 'linkedin_bio', fieldType: 'string' },
        { label: 'Google Plus URL', value: 'googleplus_url', fieldType: 'string' },
        { label: 'Name', value: 'name', fieldType: 'string' },
        { label: 'Account Number', value: 'account_number', fieldType: 'integer' },
        { label: 'Account Site', value: 'account_site', fieldType: 'string' },
        { label: 'Ticker Symbol', value: 'ticker_symbol', fieldType: 'string' },
        { label: 'SIC Code', value: 'sic_code', fieldType: 'integer' },
        { label: 'Phone', value: 'phone', fieldType: 'integer' },
        { label: 'Fax', value: 'fax', fieldType: 'integer' },
        { label: 'Website', value: 'account_site', fieldType: 'string' },
        { label: 'Number of Employees', value: 'number_of_employees', fieldType: 'integer' },
        { label: 'Annual Revenue', value: 'annual_revenue', fieldType: 'integer' },
        { label: 'Description', value: 'description', fieldType: 'integer' },
        { label: 'Billing Street', value: 'billing_street', fieldType: 'string' },
        { label: 'Billing City', value: 'billing_city', fieldType: 'string' },
        { label: 'Billing State', value: 'billing_state', fieldType: 'string' },
        { label: 'Billing Zip', value: 'billing_zip', fieldType: 'integer' },
        { label: 'Billing Country', value: 'billing_country', fieldType: 'string' },
        { label: 'Shipping Street', value: 'shipping_street', fieldType: 'string' },
        { label: 'Shipping City', value: 'shipping_city', fieldType: 'string' },
        { label: 'Shipping State', value: 'shipping_state', fieldType: 'string' },
        { label: 'Shipping Zip', value: 'shipping_zip', fieldType: 'integer' },
        { label: 'Shipping Country', value: 'shipping_country', fieldType: 'string' },
        { label: 'Record Image URL', value: 'record_image_url', fieldType: 'string' },
        { label: 'Founded Year', value: 'founded_year', fieldType: 'integer' },
        { label: 'Industry', value: 'industry', fieldType: 'string' },
    ],

    salesforce: [
        { label: 'Channel Program Name', value: 'channel_program_name', fieldType: 'string' },
        { label: 'Channel Program Level', value: 'channel_program_level', fieldType: 'string' },
        { label: 'Jigsaw Company ID', value: 'jigsaw_company_id', fieldType: 'integer' },
        { label: 'SIC Description', value: 'sic_description', fieldType: 'string' },
        { label: 'DUNS Number', value: 'duns_number', fieldType: 'integer' },
        { label: 'Tradestyle', value: 'tradestyle', fieldType: 'string' },
        { label: 'NAICS Code', value: 'naics_code', fieldType: 'integer' },
        { label: 'NAICS Description', value: 'naics_description', fieldType: 'string' },
        { label: 'Name', value: 'name', fieldType: 'string' },
        { label: 'Account Number', value: 'account_number', fieldType: 'integer' },
        { label: 'Account Site', value: 'account_site', fieldType: 'string' },
        { label: 'Ticker Symbol', value: 'ticker_symbol', fieldType: 'string' },
        { label: 'SIC Code', value: 'sic_code', fieldType: 'integer' },
        { label: 'Phone', value: 'phone', fieldType: 'integer' },
        { label: 'Fax', value: 'fax', fieldType: 'integer' },
        { label: 'Website', value: 'account_site', fieldType: 'string' },
        { label: 'Number of Employees', value: 'number_of_employees', fieldType: 'integer' },
        { label: 'Annual Revenue', value: 'annual_revenue', fieldType: 'integer' },
        { label: 'Description', value: 'description', fieldType: 'integer' },
        { label: 'Billing Street', value: 'billing_street', fieldType: 'string' },
        { label: 'Billing City', value: 'billing_city', fieldType: 'string' },
        { label: 'Billing State', value: 'billing_state', fieldType: 'string' },
        { label: 'Billing Zip', value: 'billing_zip', fieldType: 'integer' },
        { label: 'Billing Country', value: 'billing_country', fieldType: 'string' },
        { label: 'Shipping Street', value: 'shipping_street', fieldType: 'string' },
        { label: 'Shipping City', value: 'shipping_city', fieldType: 'string' },
        { label: 'Shipping State', value: 'shipping_state', fieldType: 'string' },
        { label: 'Shipping Zip', value: 'shipping_zip', fieldType: 'integer' },
        { label: 'Shipping Country', value: 'shipping_country', fieldType: 'string' },
        { label: 'Record Image URL', value: 'record_image_url', fieldType: 'string' },
        { label: 'Founded Year', value: 'founded_year', fieldType: 'integer' },
        { label: 'Industry', value: 'industry', fieldType: 'string' },
    ],

    ['zoho-crm']: [
        { label: 'Tag', value: 'tag[0]', fieldType: 'string' },
        { label: 'Owner Name', value: 'user.name', fieldType: 'string' },
        { label: 'Owner ID', value: 'user.id', fieldType: 'integer' },
        { label: 'Name', value: 'name', fieldType: 'string' },
        { label: 'Account Number', value: 'account_number', fieldType: 'integer' },
        { label: 'Account Site', value: 'account_site', fieldType: 'string' },
        { label: 'Ticker Symbol', value: 'ticker_symbol', fieldType: 'string' },
        { label: 'SIC Code', value: 'sic_code', fieldType: 'integer' },
        { label: 'Phone', value: 'phone', fieldType: 'integer' },
        { label: 'Fax', value: 'fax', fieldType: 'integer' },
        { label: 'Website', value: 'account_site', fieldType: 'string' },
        { label: 'Number of Employees', value: 'number_of_employees', fieldType: 'integer' },
        { label: 'Annual Revenue', value: 'annual_revenue', fieldType: 'integer' },
        { label: 'Description', value: 'description', fieldType: 'integer' },
        { label: 'Billing Street', value: 'billing_street', fieldType: 'string' },
        { label: 'Billing City', value: 'billing_city', fieldType: 'string' },
        { label: 'Billing State', value: 'billing_state', fieldType: 'string' },
        { label: 'Billing Zip', value: 'billing_zip', fieldType: 'integer' },
        { label: 'Billing Country', value: 'billing_country', fieldType: 'string' },
        { label: 'Shipping Street', value: 'shipping_street', fieldType: 'string' },
        { label: 'Shipping City', value: 'shipping_city', fieldType: 'string' },
        { label: 'Shipping State', value: 'shipping_state', fieldType: 'string' },
        { label: 'Shipping Zip', value: 'shipping_zip', fieldType: 'integer' },
        { label: 'Shipping Country', value: 'shipping_country', fieldType: 'string' },
        { label: 'Record Image URL', value: 'record_image_url', fieldType: 'string' },
        { label: 'Founded Year', value: 'founded_year', fieldType: 'integer' },
        { label: 'Industry', value: 'industry', fieldType: 'string' },
    ]
};


export const useCaseData = [
    {
        key: 'sales_intelligence',
        label: 'Sales Intelligence',
        types: [
            {
                key: 'decision_maker_mapping',
                label: 'Decision-Maker Mapping',
                description:
                    'The AI will tag the profile as a decision-maker based on their role, title, and alignment with your Ideal Customer Profile (ICP), such as seniority level and industry.',
                prompt:
                    'Please upload LinkedIn Profile data in Next Node.\n\nPublic User “You are a virtual sales analyst. For the LinkedIn profile below, identify if the person is a decision maker in marketing or product (titles: VP, Director, Head, CMO). Return Yes/No and a 2-bullet summary: (1) Current title and company, (2) Key domain expertise.”',
            },
            {
                key: 'meeting_prep_dossiers',
                label: 'Meeting Prep Dossiers',
                description:
                    "The AI will generate a concise summary based on the profile shared for the upcoming meeting, highlighting relevant details such as the person's role, experience, and key skills.",
                prompt:
                    'Please upload LinkedIn Profile data in Next Node.\n\nPublic User “You are a virtual sales meeting assistant. For the profile data below, summarise in 2–3 bullet points for the upcoming meeting: (1) Current role and company, (2) Past notable roles or employers, (3) Top listed skills.”',
            },
            {
                key: 'personalised_outreach_templates',
                label: 'Personalised Outreach Templates',
                description:
                    "The AI will generate a personalized outreach message based on the profile data, referencing the person's role or expertise, and suggesting a meeting or call to discuss your product or service.",
                prompt:
                    'Please upload LinkedIn Profile data in Next Node.\n\nPublic User “You are a B2B SDR drafting LinkedIn outreach. Using the profile summary below, draft a friendly personalised InMail referencing their role or expertise and suggesting a quick call to discuss [product offering]. Keep under 500 characters.”',
            },
            {
                key: 'ideal_customer_profile_refinement',
                label: 'Ideal Customer Profile Refinement',
                description:
                    'The AI will assess the profile against your Ideal Customer Profile (ICP) criteria, including industry, role, and location, and tag it as ‘ICP Fit’ or ‘Not Fit’ accordingly.',
                prompt:
                    'Please upload LinkedIn Profile data in Next Node.\n\nPublic User “You are an ICP refinement analyst. For the profile below, check if they match ICP: (Industry: SaaS, AI, FinTech; Role: VP/Director; Location: North America/Europe). Return Fit/Not Fit with a confidence score (0–100) and one-line reasoning.”',
            },
        ],
    },
    {
        key: 'talent_acquisition',
        label: 'Talent Acquisition',
        types: [
            {
                key: 'passive_candidate_fit_tagging',
                label: 'Passive Candidate Fit Tagging',
                description:
                    'The AI will evaluate the candidate’s profile against the job description criteria and tag it as ‘Fit’ or ‘Not Fit’ based on their experience, skills, and qualifications.',
                prompt:
                    'Please upload LinkedIn Profile data in Next Node.\n\nPublic User “You are a technical recruiter. For the LinkedIn profile below, determine if the candidate fits the JD requirements: (Key skills: [insert skills]; Experience level: [insert level]; Location: [insert location]). Return Fit/Not Fit and a short justification.”',
            },
            {
                key: 'interview_prep_dossiers',
                label: 'Interview Prep Dossiers',
                description:
                    'The AI will generate a summary of the candidate’s profile for the interviewer, including their current role, relevant experience, and key skills or certifications.',
                prompt:
                    'Please upload LinkedIn Profile data in Next Node.\n\nPublic User “You are an interview assistant. For the candidate profile below, summarise in 2–3 bullet points: (1) Current role and company, (2) Past notable experiences, (3) Top skills or certifications.”',
            },
            {
                key: 'team_fit_analysis',
                label: 'Team-Fit Analysis',
                description:
                    'The AI will assess the candidate’s profile to determine their cultural fit with your company’s values, tagging them as ‘Cultural Fit’ or ‘Not Fit’ based on alignment.',
                prompt:
                    'Please upload LinkedIn Profile data in Next Node.\n\nPublic User “You are a culture fit analyst. For the LinkedIn profile below, assess alignment with company values: [Insert 3 values]. Return Fit/Not Fit with a one-line explanation.”',
            },
        ],
    },
    {
        key: 'product_research',
        label: 'Product Research',
        types: [
            {
                key: 'competitor_feature_landscape',
                label: 'Competitor Feature Landscape',
                description:
                    'The AI will generate a concise summary of the company, outlining key information such as their specialties, market position, and product offerings.',
                prompt:
                    'Please upload LinkedIn Business Profile data in Next Node.\n\nBusiness Profile “You are a B2B product strategist. For the company data below, summarise in 2–3 bullet points: (1) What does the company do, (2) Their core specialties or products, (3) Market positioning if evident.”',
            },
            {
                key: 'integration_opportunity_discovery',
                label: 'Integration Opportunity Discovery',
                description:
                    'The AI will evaluate the company’s product offerings and identify potential integration opportunities with your own product suite or services.',
                prompt:
                    'Please upload LinkedIn Business Profile data in Next Node.\n\nBusiness Profile “You are a partnership analyst. For the company data below, check if any of their specialties indicate potential integration opportunities with our product suite: [insert product context]. Return Yes/No and a one-line reasoning.”',
            },
        ],
    },
    {
        key: 'operations_intelligence',
        label: 'Operations Intelligence',
        types: [
            {
                key: 'vendor_partner_vetting',
                label: 'Vendor & Partner Vetting',
                description:
                    'The AI will generate a risk profile for the vendor, including their company size, funding stage, and overall stability to assess their suitability as a partner.',
                prompt:
                    'Please upload LinkedIn Business Profile data in Next Node.\n\nBusiness Profile “You are a procurement analyst. For the vendor company data below, summarise in 2-3 bullet points: (1) Company size and staff range, (2) Funding stage and last round date, (3) Headquarters location and region. Finally, assign a Risk Tier (Low/Medium/High) based on overall stability.”',
            },
        ],
    },
    {
        key: 'marketing_insights',
        label: 'Marketing Insights',
        types: [
            {
                key: 'abm_target_list_prioritisation',
                label: 'ABM Target List Prioritisation',
                description:
                    'The AI will evaluate accounts based on your Ideal Customer Profile (ICP) criteria and prioritize them for your Account-Based Marketing (ABM) campaign.',
                prompt:
                    'Please upload LinkedIn Business Profile data in Next Node.\n\nBusiness Profile “You are a B2B marketing analyst. For the company data below, check if it matches ABM target ICP: (Industry: SaaS, AI, FinTech; Staff size: 50–500; Location: NA/EU). Return Fit/Not Fit with a confidence score (0–100) and a short justification.”',
            },
        ],
    },
];