import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Stepper,
  Step,
  StepLabel,
  Button,
  TextField,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  Divider,
  Chip
} from '@mui/material';
import {
  Business as BusinessIcon,
  People as PeopleIcon,
  Settings as SettingsIcon,
  CheckCircle as CheckCircleIcon,
  Flag as FlagIcon,
  SelectAll,
  ClearAll,
  ExpandMore,
  ExpandLess,
  Email as EmailIcon
} from '@mui/icons-material';
import {
  Switch,
  FormControlLabel,
  Collapse,
  IconButton,
  Tooltip
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import { updateCompanyFeatureFlags } from '../services/featureFlags';

const CompanySetupWizard = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeStep, setActiveStep] = useState(0);
  const [hrCredentials, setHrCredentials] = useState(null);
  
  // Company information
  const [companyInfo, setCompanyInfo] = useState({
    name: '',
    email: '',
    phone: '',
    country: 'TR',
    address: '',
    taxNumber: '',
    website: '',
    industry: '',
    size: '',
    description: ''
  });
  
  // Departments
  const [departments, setDepartments] = useState([
    { name: 'Human Resources', description: 'HR and people management' },
    { name: 'Information Technology', description: 'IT and technical support' },
    { name: 'Finance', description: 'Accounting and financial management' },
    { name: 'Operations', description: 'Daily operations and administration' }
  ]);
  
  // Settings
  const [settings, setSettings] = useState({
    timezone: 'Europe/Istanbul',
    currency: 'TRY',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '24',
    workDays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'],
    workHours: { start: '09:00', end: '18:00' },
    breakDuration: 60,
    overtimeThreshold: 8,
    leaveTypes: ['ANNUAL', 'SICK', 'PERSONAL', 'MATERNITY', 'PATERNITY'],
    attendanceMethod: 'NFC'
  });

  // Feature Flags - Page groups structure (same as CompanyFeatureFlags.jsx)
  const pageGroups = [
    {
      title: 'Dashboards',
      icon: '📊',
      description: 'Dashboard pages for different user roles',
      pages: [
        { key: 'dashboard', label: 'Dashboard', description: 'Main dashboard page' },
        { key: 'hrDashboard', label: 'HR Dashboard', description: 'HR management dashboard' },
        { key: 'employeeDashboard', label: 'Employee Dashboard', description: 'Employee self-service dashboard' },
        { key: 'adminDashboard', label: 'Admin Dashboard', description: 'Administrator dashboard' },
        { key: 'systemMonitoring', label: 'System Monitoring', description: 'System health and monitoring' }
      ]
    },
    {
      title: 'Employee Management',
      icon: '👥',
      description: 'Employee and department management features',
      pages: [
        { key: 'employees', label: 'Employees', description: 'Employee list and management' },
        { key: 'employeeDetail', label: 'Employee Detail', description: 'Individual employee details' },
        { key: 'departments', label: 'Departments', description: 'Department management' },
        { key: 'companyDirectory', label: 'Company Directory', description: 'Company-wide employee directory' }
      ]
    },
    {
      title: 'Time & Attendance',
      icon: '⏰',
      description: 'Time tracking and attendance features',
      pages: [
        { key: 'timeLogs', label: 'Time Logs', description: 'Time log management' },
        { key: 'attendance', label: 'Attendance Management', description: 'Attendance tracking and management' },
        { key: 'myTimeHistory', label: 'My Time History', description: 'Personal time history view' },
        { key: 'workdayReports', label: 'Workday Reports', description: 'Workday-based reports' }
      ]
    },
    {
      title: 'Leave Management',
      icon: '📅',
      description: 'Leave request and approval features',
      pages: [
        { key: 'leaveRequests', label: 'Leave Requests', description: 'Leave request management' }
      ]
    },
    {
      title: 'Support & Communication',
      icon: '💬',
      description: 'Tickets, notifications, and announcements',
      pages: [
        { key: 'tickets', label: 'Tickets', description: 'Support ticket system' },
        { key: 'adminTickets', label: 'Admin Tickets', description: 'Admin ticket management' },
        { key: 'notifications', label: 'Notifications', description: 'Notification system' },
        { key: 'announcements', label: 'Announcements', description: 'Company announcements' }
      ]
    },
    {
      title: 'Access & Security',
      icon: '🔒',
      description: 'Access control and device management',
      pages: [
        { key: 'accessControl', label: 'Access Control', description: 'Access control management' },
        { key: 'devices', label: 'Device Management', description: 'Device registration and management' }
      ]
    },
    {
      title: 'Reports & Analytics',
      icon: '📈',
      description: 'Reporting and accounting features',
      pages: [
        { key: 'reports', label: 'Reports & Analytics', description: 'Analytics and reporting' },
        { key: 'accounting', label: 'Accounting', description: 'Accounting integration' }
      ]
    },
    {
      title: 'Settings & Profile',
      icon: '⚙️',
      description: 'User and company settings',
      pages: [
        { key: 'profile', label: 'Profile', description: 'User profile management' },
        { key: 'settings', label: 'Settings', description: 'Application settings' },
        { key: 'account', label: 'Account Details', description: 'Account information' },
        { key: 'companyEdit', label: 'Company Edit', description: 'Company information editing' }
      ]
    },
    {
      title: 'Admin & System',
      icon: '🛠️',
      description: 'Administrative and system features',
      pages: [
        { key: 'companies', label: 'Company Management', description: 'Multi-company management' },
        { key: 'monitoring', label: 'Monitoring', description: 'System monitoring' },
        { key: 'excelImport', label: 'Excel Import', description: 'Excel data import' },
        { key: 'companySelector', label: 'Company Selector', description: 'Company switching' },
        { key: 'wiki', label: 'Wiki', description: 'Documentation wiki' },
        { key: 'companySetup', label: 'Company Setup', description: 'Company initial setup' },
        { key: 'bulkImport', label: 'Bulk Import', description: 'Bulk data import' }
      ]
    }
  ];

  // Initialize feature flags - all enabled by default
  const initializeFeatureFlags = () => {
    const pages = {};
    pageGroups.forEach(group => {
      group.pages.forEach(page => {
        pages[page.key] = true; // Default to enabled
      });
    });
    return { pages };
  };

  const [featureFlags, setFeatureFlags] = useState(initializeFeatureFlags());
  const [expandedGroups, setExpandedGroups] = useState({});
  const [createdCompanyId, setCreatedCompanyId] = useState(null);
  const [emailSent, setEmailSent] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

  const steps = [
    { label: t('companySetupWizard.companyInformation'), icon: <BusinessIcon /> },
    { label: t('companySetupWizard.departments'), icon: <PeopleIcon /> },
    { label: t('companySetupWizard.settings'), icon: <SettingsIcon /> },
    { label: t('companySetupWizard.featureFlags') || 'Feature Flags', icon: <FlagIcon /> },
    { label: t('companySetupWizard.hrCredentials'), icon: <CheckCircleIcon /> },
    { label: t('companySetupWizard.sendEmail'), icon: <EmailIcon /> }
  ];

  const countries = [
    { code: 'TR', name: 'Turkey', flag: '🇹🇷' },
    { code: 'US', name: 'United States', flag: '🇺🇸' },
    { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
    { code: 'DE', name: 'Germany', flag: '🇩🇪' },
    { code: 'FR', name: 'France', flag: '🇫🇷' }
  ];

  const industries = [
    'Technology', 'Healthcare', 'Finance', 'Education', 'Manufacturing',
    'Retail', 'Construction', 'Consulting', 'Government', 'Non-profit', 'Other'
  ];

  const companySizes = [
    '1-10 employees', '11-50 employees', '51-200 employees',
    '201-500 employees', '501-1000 employees', '1000+ employees'
  ];

  const timezones = [
    'Europe/Istanbul', 'Europe/London', 'Europe/Berlin', 'Europe/Paris',
    'America/New_York', 'America/Los_Angeles', 'Asia/Tokyo', 'Asia/Shanghai'
  ];

  const currencies = [
    { code: 'TRY', name: 'Turkish Lira', symbol: '₺' },
    { code: 'USD', name: 'US Dollar', symbol: '$' },
    { code: 'EUR', name: 'Euro', symbol: '€' },
    { code: 'GBP', name: 'British Pound', symbol: '£' }
  ];

  const workDays = [
    { value: 'MONDAY', label: 'Monday' },
    { value: 'TUESDAY', label: 'Tuesday' },
    { value: 'WEDNESDAY', label: 'Wednesday' },
    { value: 'THURSDAY', label: 'Thursday' },
    { value: 'FRIDAY', label: 'Friday' },
    { value: 'SATURDAY', label: 'Saturday' },
    { value: 'SUNDAY', label: 'Sunday' }
  ];

  const leaveTypes = [
    { value: 'ANNUAL', label: 'Annual Leave' },
    { value: 'SICK', label: 'Sick Leave' },
    { value: 'PERSONAL', label: 'Personal Leave' },
    { value: 'MATERNITY', label: 'Maternity Leave' },
    { value: 'PATERNITY', label: 'Paternity Leave' },
    { value: 'BEREAVEMENT', label: 'Bereavement Leave' },
    { value: 'JURY', label: 'Jury Duty' }
  ];

  const attendanceMethods = [
    { value: 'NFC', label: 'NFC Tags', description: 'Tap NFC tags to clock in/out' },
    { value: 'QR', label: 'QR Codes', description: 'Scan QR codes with mobile app' },
    { value: 'MOBILE', label: 'Mobile App', description: 'Use mobile app GPS location' },
    { value: 'WEB', label: 'Web Portal', description: 'Clock in/out via web browser' }
  ];

  useEffect(() => {
    // Pre-fill with user's company info if available
    if (user?.companyName) {
      setCompanyInfo(prev => ({ ...prev, name: user.companyName }));
    }
  }, [user]);

  // Validation functions
  const validateCompanyInfo = () => {
    const errors = {};
    
    if (!companyInfo.name || companyInfo.name.trim() === '') {
      errors.name = t('companySetupWizard.validation.companyNameRequired') || 'Company name is required';
    }
    
    if (!companyInfo.email || companyInfo.email.trim() === '') {
      errors.email = t('companySetupWizard.validation.emailRequired') || 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(companyInfo.email)) {
      errors.email = t('companySetupWizard.validation.emailInvalid') || 'Please enter a valid email address';
    }
    
    if (!companyInfo.phone || companyInfo.phone.trim() === '') {
      errors.phone = t('companySetupWizard.validation.phoneRequired') || 'Phone number is required';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateDepartments = () => {
    const errors = {};
    
    if (!departments || departments.length === 0) {
      errors.departments = t('companySetupWizard.validation.atLeastOneDepartment') || 'At least one department is required';
      setValidationErrors(errors);
      return false;
    }
    
    const emptyDepartments = departments.filter(dept => !dept.name || dept.name.trim() === '');
    if (emptyDepartments.length > 0) {
      errors.departments = t('companySetupWizard.validation.allDepartmentsMustHaveName') || 'All departments must have a name';
      setValidationErrors(errors);
      return false;
    }
    
    setValidationErrors({});
    return true;
  };

  const validateSettings = () => {
    const errors = {};
    
    if (!settings.timezone || settings.timezone.trim() === '') {
      errors.timezone = t('companySetupWizard.validation.timezoneRequired') || 'Timezone is required';
    }
    
    if (!settings.currency || settings.currency.trim() === '') {
      errors.currency = t('companySetupWizard.validation.currencyRequired') || 'Currency is required';
    }
    
    if (!settings.workDays || settings.workDays.length === 0) {
      errors.workDays = t('companySetupWizard.validation.atLeastOneWorkDay') || 'At least one work day must be selected';
    }
    
    if (!settings.workHours || !settings.workHours.start || !settings.workHours.end) {
      errors.workHours = t('companySetupWizard.validation.workHoursRequired') || 'Work hours are required';
    }
    
    if (!settings.leaveTypes || settings.leaveTypes.length === 0) {
      errors.leaveTypes = t('companySetupWizard.validation.atLeastOneLeaveType') || 'At least one leave type must be selected';
    }
    
    if (!settings.attendanceMethod || settings.attendanceMethod.trim() === '') {
      errors.attendanceMethod = t('companySetupWizard.validation.attendanceMethodRequired') || 'Attendance method is required';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    let isValid = true;
    
    // Validate based on current step
    switch (activeStep) {
      case 0:
        isValid = validateCompanyInfo();
        break;
      case 1:
        isValid = validateDepartments();
        break;
      case 2:
        isValid = validateSettings();
        break;
      case 3:
        // Feature flags step - no validation needed
        isValid = true;
        break;
      default:
        isValid = true;
    }
    
    if (isValid) {
      setValidationErrors({});
      setActiveStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep(prev => prev - 1);
  };

  const handleCompanyInfoChange = (field, value) => {
    setCompanyInfo(prev => ({ ...prev, [field]: value }));
  };

  const handleDepartmentChange = (index, field, value) => {
    setDepartments(prev => prev.map((dept, i) => 
      i === index ? { ...dept, [field]: value } : dept
    ));
  };

  const addDepartment = () => {
    setDepartments(prev => [...prev, { name: '', description: '' }]);
  };

  const removeDepartment = (index) => {
    setDepartments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSettingsChange = (field, value) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleWorkDaysChange = (day) => {
    setSettings(prev => ({
      ...prev,
      workDays: prev.workDays.includes(day)
        ? prev.workDays.filter(d => d !== day)
        : [...prev.workDays, day]
    }));
    if (validationErrors.workDays) {
      setValidationErrors(prev => ({ ...prev, workDays: null }));
    }
  };

  const handleLeaveTypesChange = (leaveType) => {
    setSettings(prev => ({
      ...prev,
      leaveTypes: prev.leaveTypes.includes(leaveType)
        ? prev.leaveTypes.filter(lt => lt !== leaveType)
        : [...prev.leaveTypes, leaveType]
    }));
    if (validationErrors.leaveTypes) {
      setValidationErrors(prev => ({ ...prev, leaveTypes: null }));
    }
  };

  const handleComplete = async () => {
    try {
      setLoading(true);
      setError(null);

      const setupData = {
        companyInfo,
        departments,
        settings
      };

      const response = await api.post('/companies/setup', setupData);
      
      if (response.data && response.data.data) {
        const companyId = response.data.data.companyId;
        setCreatedCompanyId(companyId);
        setHrCredentials(response.data.data);
        
        // Save feature flags after company is created
        if (companyId && featureFlags) {
          try {
            const flagsToSave = {
              companyId: companyId,
              companyName: companyInfo.name,
              pages: featureFlags.pages
            };
            await updateCompanyFeatureFlags(companyId, flagsToSave);
          } catch (flagError) {
            console.error('Failed to save feature flags:', flagError);
            // Don't block the flow if feature flags fail to save
          }
        }
        
        setActiveStep(4); // Move to HR credentials step
      } else {
        setError(t('companySetupWizard.hrCredentialsNotReceived'));
      }
    } catch (err) {
      setError(err.response?.data?.message || t('companySetupWizard.setupFailed'));
    } finally {
      setLoading(false);
    }
  };

  const handleFeatureToggle = (pageKey) => {
    setFeatureFlags(prev => ({
      ...prev,
      pages: {
        ...prev.pages,
        [pageKey]: !prev.pages[pageKey]
      }
    }));
  };

  const handleBulkToggle = (groupPages, enabled) => {
    const updatedPages = { ...featureFlags.pages };
    groupPages.forEach(page => {
      updatedPages[page.key] = enabled;
    });
    setFeatureFlags(prev => ({
      ...prev,
      pages: updatedPages
    }));
  };

  const toggleGroup = (groupTitle) => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupTitle]: !prev[groupTitle]
    }));
  };

  const renderCompanyInfo = () => (
    <Box>
      <Typography variant="h6" gutterBottom>{t('companySetupWizard.companyInformation')}</Typography>
      {validationErrors.name || validationErrors.email || validationErrors.phone ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {validationErrors.name || validationErrors.email || validationErrors.phone}
        </Alert>
      ) : null}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label={t('companySetupWizard.companyName')}
            value={companyInfo.name}
            onChange={(e) => {
              handleCompanyInfoChange('name', e.target.value);
              if (validationErrors.name) {
                setValidationErrors(prev => ({ ...prev, name: null }));
              }
            }}
            required
            error={!!validationErrors.name}
            helperText={validationErrors.name}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label={t('companySetupWizard.email')}
            type="email"
            value={companyInfo.email}
            onChange={(e) => {
              handleCompanyInfoChange('email', e.target.value);
              if (validationErrors.email) {
                setValidationErrors(prev => ({ ...prev, email: null }));
              }
            }}
            required
            error={!!validationErrors.email}
            helperText={validationErrors.email}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label={t('companySetupWizard.phoneNumber')}
            value={companyInfo.phone}
            onChange={(e) => {
              handleCompanyInfoChange('phone', e.target.value);
              if (validationErrors.phone) {
                setValidationErrors(prev => ({ ...prev, phone: null }));
              }
            }}
            required
            error={!!validationErrors.phone}
            helperText={validationErrors.phone}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <FormControl fullWidth>
            <InputLabel>{t('companySetupWizard.country')}</InputLabel>
            <Select
              value={companyInfo.country}
              onChange={(e) => handleCompanyInfoChange('country', e.target.value)}
            >
              {countries.map(country => (
                <MenuItem key={country.code} value={country.code}>
                  {country.flag} {country.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12}>
          <TextField
            fullWidth
            label={t('companySetupWizard.address')}
            multiline
            rows={3}
            value={companyInfo.address}
            onChange={(e) => handleCompanyInfoChange('address', e.target.value)}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label={t('companySetupWizard.taxNumber')}
            value={companyInfo.taxNumber}
            onChange={(e) => handleCompanyInfoChange('taxNumber', e.target.value)}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label={t('companySetupWizard.website')}
            value={companyInfo.website}
            onChange={(e) => handleCompanyInfoChange('website', e.target.value)}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <FormControl fullWidth>
            <InputLabel>{t('companySetupWizard.industry')}</InputLabel>
            <Select
              value={companyInfo.industry}
              onChange={(e) => handleCompanyInfoChange('industry', e.target.value)}
            >
              {industries.map(industry => (
                <MenuItem key={industry} value={industry}>{industry}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} md={6}>
          <FormControl fullWidth>
            <InputLabel>{t('companySetupWizard.companySize')}</InputLabel>
            <Select
              value={companyInfo.size}
              onChange={(e) => handleCompanyInfoChange('size', e.target.value)}
            >
              {companySizes.map(size => (
                <MenuItem key={size} value={size}>{size}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12}>
          <TextField
            fullWidth
            label={t('companySetupWizard.description')}
            multiline
            rows={3}
            value={companyInfo.description}
            onChange={(e) => handleCompanyInfoChange('description', e.target.value)}
          />
        </Grid>
      </Grid>
    </Box>
  );

  const renderDepartments = () => (
    <Box>
      <Typography variant="h6" gutterBottom>{t('companySetupWizard.departments')}</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {t('companySetupWizard.setUpOrganizationalStructure')}
      </Typography>
      {validationErrors.departments ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {validationErrors.departments}
        </Alert>
      ) : null}
      
      {departments.map((dept, index) => (
        <Card key={index} sx={{ mb: 2 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={5}>
                <TextField
                  fullWidth
                  label={t('companySetupWizard.departmentName')}
                  value={dept.name}
                  onChange={(e) => {
                    handleDepartmentChange(index, 'name', e.target.value);
                    if (validationErrors.departments) {
                      setValidationErrors(prev => ({ ...prev, departments: null }));
                    }
                  }}
                  required
                  error={!!validationErrors.departments && (!dept.name || dept.name.trim() === '')}
                />
              </Grid>
              <Grid item xs={12} md={5}>
                <TextField
                  fullWidth
                  label={t('companySetupWizard.description')}
                  value={dept.description}
                  onChange={(e) => handleDepartmentChange(index, 'description', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} md={2}>
                <Button
                  color="error"
                  onClick={() => removeDepartment(index)}
                  disabled={departments.length <= 1}
                >
                  {t('companySetupWizard.remove')}
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      ))}
      
      <Button variant="outlined" onClick={addDepartment} sx={{ mt: 2 }}>
        {t('companySetupWizard.addDepartment')}
      </Button>
    </Box>
  );

  const renderSettings = () => (
    <Box>
      <Typography variant="h6" gutterBottom>{t('companySetupWizard.settings')}</Typography>
      {(validationErrors.timezone || validationErrors.currency || validationErrors.workDays || validationErrors.workHours || validationErrors.leaveTypes || validationErrors.attendanceMethod) ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {validationErrors.timezone || validationErrors.currency || validationErrors.workDays || validationErrors.workHours || validationErrors.leaveTypes || validationErrors.attendanceMethod}
        </Alert>
      ) : null}
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <FormControl fullWidth error={!!validationErrors.timezone}>
            <InputLabel required>{t('companySetupWizard.timezone')}</InputLabel>
            <Select
              value={settings.timezone}
              onChange={(e) => {
                handleSettingsChange('timezone', e.target.value);
                if (validationErrors.timezone) {
                  setValidationErrors(prev => ({ ...prev, timezone: null }));
                }
              }}
            >
              {timezones.map(tz => (
                <MenuItem key={tz} value={tz}>{tz}</MenuItem>
              ))}
            </Select>
            {validationErrors.timezone && (
              <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.75 }}>
                {validationErrors.timezone}
              </Typography>
            )}
          </FormControl>
        </Grid>
        <Grid item xs={12} md={6}>
          <FormControl fullWidth error={!!validationErrors.currency}>
            <InputLabel required>{t('companySetupWizard.currency')}</InputLabel>
            <Select
              value={settings.currency}
              onChange={(e) => {
                handleSettingsChange('currency', e.target.value);
                if (validationErrors.currency) {
                  setValidationErrors(prev => ({ ...prev, currency: null }));
                }
              }}
            >
              {currencies.map(currency => (
                <MenuItem key={currency.code} value={currency.code}>
                  {currency.symbol} {currency.name}
                </MenuItem>
              ))}
            </Select>
            {validationErrors.currency && (
              <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.75 }}>
                {validationErrors.currency}
              </Typography>
            )}
          </FormControl>
        </Grid>
        
        <Grid item xs={12}>
          <Typography variant="subtitle1" gutterBottom>
            {t('companySetupWizard.workDays')} <span style={{ color: 'red' }}>*</span>
          </Typography>
          {validationErrors.workDays && (
            <Typography variant="caption" color="error" sx={{ mb: 1, display: 'block' }}>
              {validationErrors.workDays}
            </Typography>
          )}
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {workDays.map(day => {
              const isSelected = settings.workDays.includes(day.value);
              return (
                <Chip
                  key={day.value}
                  label={t(`companySetupWizard.${day.value.toLowerCase()}`)}
                  onClick={() => handleWorkDaysChange(day.value)}
                  sx={{
                    borderRadius: 2,
                    fontWeight: 600,
                    transition: 'all 0.2s ease',
                    cursor: 'pointer',
                    ...(isSelected ? {
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                        boxShadow: '0 6px 16px rgba(102, 126, 234, 0.4)',
                        transform: 'translateY(-2px)'
                      }
                    } : {
                      background: 'rgba(255, 255, 255, 0.9)',
                      color: '#424242',
                      border: '1px solid rgba(0, 0, 0, 0.12)',
                      '&:hover': {
                        background: 'rgba(102, 126, 234, 0.08)',
                        borderColor: '#667eea',
                        transform: 'translateY(-1px)'
                      }
                    })
                  }}
                />
              );
            })}
          </Box>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label={t('companySetupWizard.workStartTime')}
            type="time"
            value={settings.workHours.start}
            onChange={(e) => {
              handleSettingsChange('workHours', { ...settings.workHours, start: e.target.value });
              if (validationErrors.workHours) {
                setValidationErrors(prev => ({ ...prev, workHours: null }));
              }
            }}
            InputLabelProps={{ shrink: true }}
            required
            error={!!validationErrors.workHours}
            helperText={validationErrors.workHours}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label={t('companySetupWizard.workEndTime')}
            type="time"
            value={settings.workHours.end}
            onChange={(e) => {
              handleSettingsChange('workHours', { ...settings.workHours, end: e.target.value });
              if (validationErrors.workHours) {
                setValidationErrors(prev => ({ ...prev, workHours: null }));
              }
            }}
            InputLabelProps={{ shrink: true }}
            required
            error={!!validationErrors.workHours}
            helperText={validationErrors.workHours}
          />
        </Grid>
        
        <Grid item xs={12}>
          <Typography variant="subtitle1" gutterBottom>
            {t('companySetupWizard.leaveTypes')} <span style={{ color: 'red' }}>*</span>
          </Typography>
          {validationErrors.leaveTypes && (
            <Typography variant="caption" color="error" sx={{ mb: 1, display: 'block' }}>
              {validationErrors.leaveTypes}
            </Typography>
          )}
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {leaveTypes.map(leaveType => {
              const isSelected = settings.leaveTypes.includes(leaveType.value);
              return (
                <Chip
                  key={leaveType.value}
                  label={t(`companySetupWizard.${leaveType.value.toLowerCase()}`)}
                  onClick={() => handleLeaveTypesChange(leaveType.value)}
                  sx={{
                    borderRadius: 2,
                    fontWeight: 600,
                    transition: 'all 0.2s ease',
                    cursor: 'pointer',
                    ...(isSelected ? {
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                        boxShadow: '0 6px 16px rgba(102, 126, 234, 0.4)',
                        transform: 'translateY(-2px)'
                      }
                    } : {
                      background: 'rgba(255, 255, 255, 0.9)',
                      color: '#424242',
                      border: '1px solid rgba(0, 0, 0, 0.12)',
                      '&:hover': {
                        background: 'rgba(102, 126, 234, 0.08)',
                        borderColor: '#667eea',
                        transform: 'translateY(-1px)'
                      }
                    })
                  }}
                />
              );
            })}
          </Box>
        </Grid>
        
        <Grid item xs={12}>
          <Typography variant="subtitle1" gutterBottom>
            {t('companySetupWizard.attendanceMethod')} <span style={{ color: 'red' }}>*</span>
          </Typography>
          {validationErrors.attendanceMethod && (
            <Typography variant="caption" color="error" sx={{ mb: 1, display: 'block' }}>
              {validationErrors.attendanceMethod}
            </Typography>
          )}
          <Grid container spacing={2}>
            {attendanceMethods.map(method => (
              <Grid item xs={12} md={6} key={method.value}>
                <Card 
                  sx={{ 
                    cursor: 'pointer',
                    border: settings.attendanceMethod === method.value ? '2px solid' : '1px solid',
                    borderColor: settings.attendanceMethod === method.value ? 'primary.main' : 'divider'
                  }}
                  onClick={() => {
                    handleSettingsChange('attendanceMethod', method.value);
                    if (validationErrors.attendanceMethod) {
                      setValidationErrors(prev => ({ ...prev, attendanceMethod: null }));
                    }
                  }}
                >
                  <CardContent>
                    <Typography variant="h6">{method.label}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {method.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );

  const renderFeatureFlags = () => (
    <Box>
      <Typography variant="h6" gutterBottom>
        {t('companySetupWizard.selectCompanyFeatures') || 'Select Company Features'}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {t('companySetupWizard.configureFeaturesDescription') || 'Choose which features should be enabled for this company. You can change these settings later from the Company Feature Flags page.'}
      </Typography>

      {pageGroups.map((group) => {
        const groupEnabled = group.pages.filter(p => featureFlags.pages[p.key]).length;
        const groupTotal = group.pages.length;
        const allEnabled = groupEnabled === groupTotal;
        const allDisabled = groupEnabled === 0;
        const isExpanded = expandedGroups[group.title] !== false;

        return (
          <Card key={group.title} sx={{ mb: 2 }}>
            <CardContent>
              <Box 
                sx={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  cursor: 'pointer',
                  mb: isExpanded ? 2 : 0
                }}
                onClick={() => toggleGroup(group.title)}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Typography variant="h6" sx={{ fontSize: '1.1rem' }}>
                    {group.icon} {group.title}
                  </Typography>
                  <Chip 
                    label={`${groupEnabled}/${groupTotal}`}
                    size="small"
                    color={allEnabled ? 'success' : allDisabled ? 'error' : 'warning'}
                    variant="outlined"
                  />
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {!allEnabled && (
                    <Tooltip title="Enable All">
                      <IconButton 
                        size="small" 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleBulkToggle(group.pages, true);
                        }}
                      >
                        <SelectAll />
                      </IconButton>
                    </Tooltip>
                  )}
                  {!allDisabled && (
                    <Tooltip title="Disable All">
                      <IconButton 
                        size="small" 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleBulkToggle(group.pages, false);
                        }}
                      >
                        <ClearAll />
                      </IconButton>
                    </Tooltip>
                  )}
                  <IconButton size="small">
                    {isExpanded ? <ExpandLess /> : <ExpandMore />}
                  </IconButton>
                </Box>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {group.description}
              </Typography>
              <Collapse in={isExpanded}>
                <Divider sx={{ my: 2 }} />
                <Grid container spacing={2}>
                  {group.pages.map((page) => {
                    const isEnabled = featureFlags.pages[page.key] || false;
                    return (
                      <Grid item xs={12} sm={6} md={4} key={page.key}>
                        <Paper 
                          variant="outlined" 
                          sx={{ 
                            p: 2,
                            borderRadius: 2,
                            backgroundColor: isEnabled ? 'rgba(76, 175, 80, 0.1)' : 'rgba(255, 255, 255, 0.95)',
                            borderColor: isEnabled ? '#4caf50' : 'rgba(102, 126, 234, 0.2)',
                            borderWidth: isEnabled ? 2 : 1,
                            transition: 'all 0.3s ease',
                            '&:hover': {
                              transform: 'translateY(-2px)',
                              boxShadow: '0 4px 12px rgba(102, 126, 234, 0.15)',
                              borderColor: isEnabled ? '#4caf50' : '#667eea'
                            }
                          }}
                        >
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                            <Box sx={{ flex: 1 }}>
                              <Typography variant="subtitle1" fontWeight="medium">
                                {page.label}
                              </Typography>
                              {page.description && (
                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                                  {page.description}
                                </Typography>
                              )}
                            </Box>
                            <Switch
                              checked={isEnabled}
                              onChange={() => handleFeatureToggle(page.key)}
                              size="small"
                              color="success"
                            />
                          </Box>
                          <Chip 
                            label={isEnabled ? 'Enabled' : 'Disabled'} 
                            size="small" 
                            color={isEnabled ? 'success' : 'default'}
                            sx={{ mt: 1 }}
                          />
                        </Paper>
                      </Grid>
                    );
                  })}
                </Grid>
              </Collapse>
            </CardContent>
          </Card>
        );
      })}
    </Box>
  );

  const renderHrCredentials = () => {
    if (!hrCredentials) {
      return (
        <Box>
          <Typography variant="h6" gutterBottom>{t('companySetupWizard.setupComplete')}</Typography>
          <Typography variant="body1" sx={{ mb: 3 }}>
            {t('companySetupWizard.companyConfiguredSuccessfully')}
          </Typography>
        </Box>
      );
    }

    return (
      <Box>
        <Typography variant="h5" gutterBottom sx={{ color: 'success.main', fontWeight: 600 }}>
          {t('companySetupWizard.hrAccountCredentials')}
        </Typography>
        <Typography variant="body1" sx={{ mb: 4 }}>
          {t('companySetupWizard.hrCredentialsDescription') || 'HR account has been created. Review the credentials below.'}
        </Typography>
        
        <Alert severity="info" sx={{ mb: 4 }}>
          <Typography variant="subtitle2" gutterBottom>
            <strong>{t('companySetupWizard.important')}</strong> {t('companySetupWizard.saveHrCredentials')}
          </Typography>
        </Alert>
        
        <Card sx={{ mb: 3, border: '2px solid', borderColor: 'primary.main' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ color: 'primary.main' }}>
              {t('companySetupWizard.hrAccountCredentials')}
            </Typography>
            <Divider sx={{ my: 2 }} />
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">{t('companyManagement.company')}:</Typography>
                <Typography variant="body1" fontWeight={500}>{hrCredentials.companyName}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">{t('companySetupWizard.hrName')}</Typography>
                <Typography variant="body1" fontWeight={500}>
                  {hrCredentials.hrFirstName} {hrCredentials.hrLastName}
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">{t('companySetupWizard.email')}:</Typography>
                <Typography variant="body1" fontWeight={500} sx={{ fontFamily: 'monospace' }}>
                  {hrCredentials.hrEmail}
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">{t('companySetupWizard.password')}</Typography>
                <Typography variant="body1" fontWeight={500} sx={{ fontFamily: 'monospace', color: 'error.main' }}>
                  {hrCredentials.hrPassword}
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
        
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
          <Button
            variant="outlined"
            onClick={() => {
              // Copy credentials to clipboard
              const text = `${t('companySetupWizard.hrAccountCredentials')}\n\n${t('companyManagement.company')}: ${hrCredentials.companyName}\n${t('companySetupWizard.email')}: ${hrCredentials.hrEmail}\n${t('companySetupWizard.password')}: ${hrCredentials.hrPassword}`;
              navigator.clipboard.writeText(text);
              alert(t('companySetupWizard.credentialsCopied') || 'Credentials copied to clipboard');
            }}
          >
            {t('companySetupWizard.copyCredentials')}
          </Button>
        </Box>
      </Box>
    );
  };

  const renderEmailTemplate = () => {
    if (!hrCredentials) {
      return (
        <Box>
          <Typography variant="h6" gutterBottom>{t('companySetupWizard.setupComplete')}</Typography>
        </Box>
      );
    }

    const handleSendEmail = async () => {
      try {
        setSendingEmail(true);
        setError(null);

        // Send HR welcome email with credentials
        const response = await api.post(`/companies/${createdCompanyId}/send-hr-welcome-email`, {
          hrEmail: hrCredentials.hrEmail,
          password: hrCredentials.hrPassword
        });
        
        if (response.data && response.data.success) {
          setEmailSent(true);
        } else {
          setError(t('companySetupWizard.emailSendFailed') || 'Failed to send email');
        }
      } catch (err) {
        console.error('Failed to send email:', err);
        setError(err.response?.data?.message || t('companySetupWizard.emailSendFailed') || 'Failed to send email');
      } finally {
        setSendingEmail(false);
      }
    };

    return (
      <Box>
        <Typography variant="h5" gutterBottom sx={{ color: 'primary.main', fontWeight: 600 }}>
          {t('companySetupWizard.sendWelcomeEmail') || 'Send Welcome Email'}
        </Typography>
        <Typography variant="body1" sx={{ mb: 4 }}>
          {t('companySetupWizard.emailTemplateDescription') || 'Preview the welcome email that will be sent to the HR user with their login credentials.'}
        </Typography>

        {emailSent && (
          <Alert severity="success" sx={{ mb: 4 }}>
            {t('companySetupWizard.emailSentSuccessfully') || 'Email sent successfully!'}
          </Alert>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 4 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <Card sx={{ mb: 3, border: '1px solid', borderColor: 'divider' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              {t('companySetupWizard.emailPreview') || 'Email Preview'}
            </Typography>
            <Divider sx={{ my: 2 }} />
            
            <Paper 
              variant="outlined" 
              sx={{ 
                p: 3, 
                backgroundColor: '#f5f5f5',
                maxHeight: '500px',
                overflow: 'auto'
              }}
            >
              <Box sx={{ backgroundColor: 'white', p: 3, borderRadius: 1 }}>
                <Typography variant="h4" gutterBottom sx={{ color: 'primary.main', mb: 2 }}>
                  TeamSphere
                </Typography>
                <Typography variant="h5" gutterBottom>
                  {t('companySetupWizard.welcomeAsHr') || 'Welcome as HR!'}
                </Typography>
                <Typography variant="body1" paragraph>
                  {t('companySetupWizard.dear') || 'Dear'} <strong>{hrCredentials.hrFirstName} {hrCredentials.hrLastName}</strong>,
                </Typography>
                <Typography variant="body1" paragraph>
                  {t('companySetupWizard.congratulationsHr') || 'Congratulations! You have been added as an HR user for'} <strong>{hrCredentials.companyName}</strong>.
                </Typography>
                
                <Box sx={{ backgroundColor: '#fff3cd', border: '1px solid #ffc107', borderRadius: 1, p: 2, my: 2 }}>
                  <Typography variant="h6" gutterBottom sx={{ color: '#856404' }}>
                    {t('companySetupWizard.yourLoginCredentials') || 'Your Login Credentials:'}
                  </Typography>
                  <Typography variant="body1" paragraph>
                    <strong>{t('companySetupWizard.email')}:</strong> {hrCredentials.hrEmail}
                  </Typography>
                  <Typography variant="body1" paragraph>
                    <strong>{t('companySetupWizard.password')}:</strong> {hrCredentials.hrPassword}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#856404', display: 'block', mt: 1 }}>
                    ⚠️ {t('companySetupWizard.changePasswordAfterFirstLogin') || 'Please change your password after your first login for security.'}
                  </Typography>
                </Box>

                <Typography variant="body1" paragraph>
                  {t('companySetupWizard.hrAccessDescription') || 'As an HR user, you have access to comprehensive employee management tools and can help manage your company\'s workforce efficiently.'}
                </Typography>
                <Typography variant="body1" paragraph>
                  {t('companySetupWizard.contactSupport') || 'If you have any questions, please don\'t hesitate to contact our support team.'}
                </Typography>
                <Typography variant="body1" paragraph>
                  {t('companySetupWizard.bestRegards') || 'Best regards,'}<br />
                  <strong>TeamSphere Team</strong>
                </Typography>
              </Box>
            </Paper>
          </CardContent>
        </Card>

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 3 }}>
          {!emailSent ? (
            <Button
              variant="contained"
              color="primary"
              size="large"
              onClick={handleSendEmail}
              disabled={sendingEmail}
              startIcon={sendingEmail ? <CircularProgress size={20} /> : <EmailIcon />}
              sx={{
                borderRadius: 2,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                boxShadow: '0 4px 16px rgba(102, 126, 234, 0.3)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                  boxShadow: '0 6px 20px rgba(102, 126, 234, 0.4)',
                  transform: 'translateY(-2px)'
                }
              }}
            >
              {sendingEmail ? (t('companySetupWizard.sending') || 'Sending...') : (t('companySetupWizard.sendEmail') || 'Send Email')}
            </Button>
          ) : (
            <Button
              variant="contained"
              color="success"
              size="large"
              onClick={() => navigate('/companies')}
              sx={{
                borderRadius: 2,
                boxShadow: '0 4px 16px rgba(76, 175, 80, 0.3)',
                '&:hover': {
                  boxShadow: '0 6px 20px rgba(76, 175, 80, 0.4)',
                  transform: 'translateY(-2px)'
                }
              }}
            >
              {t('companySetupWizard.goToCompanyManagement')}
            </Button>
          )}
        </Box>
      </Box>
    );
  };

  const getStepContent = (step) => {
    switch (step) {
      case 0: return renderCompanyInfo();
      case 1: return renderDepartments();
      case 2: return renderSettings();
      case 3: return renderFeatureFlags();
      case 4: return renderHrCredentials();
      case 5: return renderEmailTemplate();
      default: return 'Unknown step';
    }
  };

  return (
    <Box
      sx={{
        minHeight: 'calc(100vh - 64px)',
        background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
        position: 'relative',
        margin: -3,
        padding: 3,
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'radial-gradient(circle at 20% 50%, rgba(102, 126, 234, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(118, 75, 162, 0.1) 0%, transparent 50%)',
          pointerEvents: 'none',
          zIndex: 0
        }
      }}
    >
      <Box sx={{ position: 'relative', zIndex: 1, maxWidth: 1000, mx: 'auto' }}>
        <Typography 
          variant="h4" 
          gutterBottom 
          align="center"
          sx={{
            fontWeight: 700,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            mb: 4
          }}
        >
          {t('pageTitles.companySetupWizard')}
        </Typography>
      
      <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
        {steps.map((step, index) => (
          <Step key={step.label}>
            <StepLabel icon={step.icon}>{step.label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Paper 
        sx={{ 
          p: 3,
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          borderRadius: 3,
          border: '1px solid rgba(255, 255, 255, 0.3)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
        }}
      >
        {getStepContent(activeStep)}
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
          <Button
            disabled={activeStep === 0}
            onClick={handleBack}
            sx={{ borderRadius: 2 }}
          >
            {t('common.back')}
          </Button>
          
          {activeStep === steps.length - 1 ? (
            <Button
              variant="contained"
              onClick={() => navigate('/companies')}
              sx={{
                borderRadius: 2,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                boxShadow: '0 4px 16px rgba(102, 126, 234, 0.3)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                  boxShadow: '0 6px 20px rgba(102, 126, 234, 0.4)',
                  transform: 'translateY(-2px)'
                }
              }}
            >
              {t('companySetupWizard.goToCompanyManagement')}
            </Button>
          ) : activeStep === 4 ? (
            <Button
              variant="contained"
              onClick={handleNext}
              sx={{
                borderRadius: 2,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                boxShadow: '0 4px 16px rgba(102, 126, 234, 0.3)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                  boxShadow: '0 6px 20px rgba(102, 126, 234, 0.4)',
                  transform: 'translateY(-2px)'
                }
              }}
            >
              {t('common.next')}
            </Button>
          ) : activeStep === 3 ? (
            <Button
              variant="contained"
              onClick={handleComplete}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : <CheckCircleIcon />}
              sx={{
                borderRadius: 2,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                boxShadow: '0 4px 16px rgba(102, 126, 234, 0.3)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                  boxShadow: '0 6px 20px rgba(102, 126, 234, 0.4)',
                  transform: 'translateY(-2px)'
                },
                '&:disabled': {
                  background: 'rgba(0, 0, 0, 0.12)',
                  color: 'rgba(0, 0, 0, 0.26)'
                }
              }}
            >
              {loading ? t('companySetupWizard.completing') : t('companySetupWizard.completeSetup')}
            </Button>
          ) : (
            <Button
              variant="contained"
              onClick={handleNext}
              sx={{
                borderRadius: 2,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                boxShadow: '0 4px 16px rgba(102, 126, 234, 0.3)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                  boxShadow: '0 6px 20px rgba(102, 126, 234, 0.4)',
                  transform: 'translateY(-2px)'
                }
              }}
            >
              {t('common.next')}
            </Button>
          )}
        </Box>
      </Paper>
      </Box>
    </Box>
  );
};

export default CompanySetupWizard;
