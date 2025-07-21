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




export const salesforceFields = [
    { label: 'Last Name', value: 'last_name' },
    { label: 'First Name', value: 'first_name' },
    { label: 'Phone', value: 'phone' },
    { label: 'Email', value: 'email' },
    { label: 'Other City', value: 'other_city' },
    { label: 'Other State', value: 'other_state' },
    { label: 'Other Postal Code', value: 'other_postal_code' },
    { label: 'Other Country', value: 'other_country' },
    { label: 'Mailing Street', value: 'mailing_city' },
    { label: 'Mailing State', value: 'maiiling_state' },
    { label: 'Mailing City', value: 'mailing_city' },
    { label: 'Mailing Postal Code', value: 'mailing_postal_code' },
    { label: 'Mailing Country', value: 'mailing_country' },
    { label: 'Fax', value: 'fax' },
    { label: 'Mobile Phone', value: 'phone' },
    { label: 'Home Phone', value: 'phone' },
    { label: 'Other Phone', value: 'phone' },
    { label: 'Job Title', value: 'title' },
    { label: 'Department', value: 'department' },
    { label: 'Photo URL', value: 'photo_url' },
    { label: 'Other Street', value: 'other_street' },
    { label: 'Salutation', value: 'salutation' },
];



export const zohoFields = [
    { label: 'First Name', value: 'first_name' },
    { label: 'Last Name', value: 'last_name' },
    // { label: 'Full Name', value: 'full_name' },
    { label: 'Email', value: 'email' },
    { label: 'Phone', value: 'phone' },
    { label: 'Record ID', value: 'id' },
    { label: 'Title', value: 'title' },
    { label: 'Department', value: 'department' },
    { label: 'Fax', value: 'fax' },
    { label: 'Mobile', value: 'phone' },
    { label: 'Twitter', value: 'twitter' },
    { label: 'Mailing Street', value: 'mailing_street' },
    { label: 'Mailing City', value: 'mailing_city' },
    { label: 'Mailing State', value: 'maiiling_state' },
    { label: 'Mailing ZIP', value: 'mailing_postal_code' },
    { label: 'Mailing Country', value: 'mailing_country' },
    { label: 'Other Street', value: 'other_street' },
    { label: 'Other City', value: 'other_city' },
    { label: 'Other State', value: 'other_state' },
    { label: 'Other ZIP', value: 'other_postal_code' },
    { label: 'Other Country', value: 'other_country' },
    { label: 'Description', value: 'description' },
    { label: 'Skype ID', value: 'skype_id' },
    { label: 'Salutation', value: 'salutation' },
    { label: 'Lead Source', value: 'lead_source' },
]