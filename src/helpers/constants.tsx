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


export const hubspotFields = [
    { label: 'First Name', value: 'first_name' },
    { label: 'Last Name', value: 'last_name' },
    { label: 'Email', value: 'email' },
    { label: 'Phone', value: 'phone' },
    { label: 'Salutation', value: 'salutation' },
    { label: 'Company', value: 'company' },
    { label: 'Twitter Handle', value: 'twitter' },
    { label: 'Fax', value: 'fax' },
    { label: 'Address', value: 'address' },
    { label: 'City', value: 'city' },
    { label: 'ZIP/Postal Code', value: 'mailing_postal_code' },
    { label: 'State/Region', value: 'state' },
    { label: 'Country', value: 'country' },
    { label: 'Website', value: 'website' },
    { label: 'Company Size', value: 'company_size' },
    { label: 'Degree', value: 'degree' },
    { label: 'Gender', value: 'gender' },
    { label: 'Job Function', value: 'job_function' },
    { label: 'Field of Study', value: 'field_of_study' },
    { label: 'Marital Status', value: 'maritial_status' },
    { label: 'Relationship Status', value: 'relationship_status' },
    { label: 'Military Status', value: 'military_status' },
    { label: 'School', value: 'school' },
    { label: 'Job Title', value: 'job_title' },
];




export const salesForceFields = [
    { label: 'Last Name', value: 'LastName' },
    { label: 'First Name', value: 'FirstName' },
    { label: 'Full Name', value: 'Name' },
    { label: 'Phone', value: 'Phone' },
    { label: 'Email', value: 'Email' },
    { label: 'User ID', value: 'Id' },
    { label: 'Other Street', value: 'OtherStreet' },
    { label: 'Other City', value: 'OtherCity' },
    { label: 'Other State', value: 'OtherState' },
    { label: 'Other Postal Code', value: 'OtherPostalCode' },
    { label: 'Other Country', value: 'OtherCountry' },
    { label: 'Mailing Street', value: 'MailingStreet' },
    { label: 'Mailing City', value: 'MailingCity' },
    { label: 'Mailing State', value: 'MailingState' },
    { label: 'Mailing Postal Code', value: 'MailingPostalCode' },
    { label: 'Mailing Country', value: 'MailingCountry' },
    { label: 'Fax', value: 'Fax' },
    { label: 'Mobile Phone', value: 'MobilePhone' },
    { label: 'Home Phone', value: 'HomePhone' },
    { label: 'Other Phone', value: 'OtherPhone' },
    { label: 'Job Title', value: 'Title' },
    { label: 'Department', value: 'Department' },
    { label: 'Photo URL', value: 'PhotoUrl' },
    { label: 'Lead Source', value: 'LeadSource' },
    { label: 'Salutation', value: 'Salutation' },
];


// All Zoho CRM Contact fields extracted from your mapping
export const zohoFields = [
    { label: 'First Name', value: 'First_Name' },
    { label: 'Last Name', value: 'Last_Name' },
    { label: 'Full Name', value: 'Full_Name' },
    { label: 'Email', value: 'Email' },
    { label: 'Phone', value: 'Phone' },
    { label: 'Record ID', value: 'id' },
    { label: 'Job Title', value: 'Title' },
    { label: 'Department', value: 'Department' },
    { label: 'Fax', value: 'Fax' },
    { label: 'Mobile', value: 'Mobile' },
    { label: 'Twitter', value: 'Twitter' },
    { label: 'Mailing Street', value: 'Mailing_Street' },
    { label: 'Mailing City', value: 'Mailing_City' },
    { label: 'Mailing State', value: 'Mailing_State' },
    { label: 'Mailing ZIP', value: 'Mailing_Zip' },
    { label: 'Mailing Country', value: 'Mailing_Country' },
    { label: 'Other Street', value: 'Other_Street' },
    { label: 'Other City', value: 'Other_City' },
    { label: 'Other State', value: 'Other_State' },
    { label: 'Other ZIP', value: 'Other_Zip' },
    { label: 'Other Country', value: 'Other_Country' },
    { label: 'Description', value: 'Description' },
    { label: 'Skype ID', value: 'Skype_ID' },
    { label: 'Salutation', value: 'Salutation' },
    { label: 'Lead Source', value: 'Lead_Source' },
];