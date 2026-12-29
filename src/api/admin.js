import apiClient from '../utils/api';

const client = apiClient;

function unwrap(data) {
  // Some endpoints return {success, data}, others return raw arrays/objects
  if (data && typeof data === 'object' && 'data' in data) return data.data;
  return data;
}

export const adminApi = {
  // Courses
  courses: {
    list: () => client.get('/courses/manage').then((r) => unwrap(r.data)),
    get: (id) => client.get(`/courses/${id}`).then((r) => unwrap(r.data)),
    create: (formData) =>
      client
        .post('/courses', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        .then((r) => unwrap(r.data)),
    update: (id, formData) =>
      client
        .post(`/courses/${id}?_method=PUT`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        .then((r) => unwrap(r.data)),
    remove: (id) => client.delete(`/courses/${id}`).then((r) => r.data),
    toggleActive: (id) => client.post(`/courses/${id}/isActive`).then((r) => r.data),
    toggleApplication: (id) => client.post(`/courses/${id}/application`).then((r) => r.data),
  },

  // Blogs
  blogs: {
    list: () => client.get('/blogs').then((r) => unwrap(r.data)),
    get: (id) => client.get(`/blogs/${id}`).then((r) => unwrap(r.data)),
    create: (formData) =>
      client
        .post('/blogs', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        .then((r) => unwrap(r.data)),
    update: (id, formData) =>
      client
        .post(`/blogs/${id}?_method=PUT`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        .then((r) => unwrap(r.data)),
    remove: (id) => client.delete(`/blogs/${id}`).then((r) => r.data),
    toggleActive: (id) => client.post(`/blogs/${id}/toggle-active`).then((r) => r.data),
  },

  // Course Categories
  categories: {
    list: () => client.get('/course-categories').then((r) => unwrap(r.data)),
    create: (payload) => client.post('/course-categories', payload).then((r) => unwrap(r.data)),
    update: (id, payload) => client.put(`/course-categories/${id}`, payload).then((r) => unwrap(r.data)),
    remove: (id) => client.delete(`/course-categories/${id}`).then((r) => r.data),
  },

  // Users / Roles / Permissions
  users: {
    list: () => client.get('/users').then((r) => unwrap(r.data)),
    get: (id) => client.get(`/users/${id}`).then((r) => unwrap(r.data)),
    create: (payload) => client.post('/users', payload).then((r) => unwrap(r.data)),
    update: (id, payload) => client.put(`/users/${id}`, payload).then((r) => unwrap(r.data)),
    remove: (id) => client.delete(`/users/${id}`).then((r) => r.data),
    assignedCourses: (id) => client.get(`/users/${id}/assigned-courses`).then((r) => r.data),
    syncAssignedCourses: (id, courseIds) =>
      client.put(`/users/${id}/assigned-courses`, { course_ids: courseIds }).then((r) => r.data),
  },
  roles: {
    list: () => client.get('/roles').then((r) => unwrap(r.data)),
    create: (payload) => client.post('/roles', payload).then((r) => unwrap(r.data)),
    update: (id, payload) => client.put(`/roles/${id}`, payload).then((r) => unwrap(r.data)),
    remove: (id) => client.delete(`/roles/${id}`).then((r) => r.data),
  },
  permissions: {
    list: () => client.get('/permissions').then((r) => unwrap(r.data)),
    create: (payload) => client.post('/permissions', payload).then((r) => unwrap(r.data)),
    update: (id, payload) => client.put(`/permissions/${id}`, payload).then((r) => unwrap(r.data)),
    remove: (id) => client.delete(`/permissions/${id}`).then((r) => r.data),
  },

  // Assignments / Modules
  assignments: {
    list: (params) =>
      client.get('/assignments', { params }).then((r) => {
        const data = unwrap(r.data);
        return data?.assignments || [];
      }),
    meta: (params) => client.get('/assignments', { params }).then((r) => unwrap(r.data)),
    // Backend `show` accepts numeric id or slug.
    get: (idOrSlug) =>
      client.get(`/assignments/${idOrSlug}`).then((r) => {
        const data = unwrap(r.data);
        return data;
      }),
    create: (formData) =>
      client
        .post('/assignments', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        .then((r) => unwrap(r.data)),
    update: (id, formData) =>
      client
        .post(`/assignments/${id}?_method=PUT`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        .then((r) => unwrap(r.data)),
    remove: (id) => client.delete(`/assignments/${id}`).then((r) => r.data),
  },
  modules: {
    list: (params) => client.get('/modules', { params }).then((r) => unwrap(r.data)),
    get: (id) => client.get(`/modules/${id}`).then((r) => unwrap(r.data)),
    create: (payload) => client.post('/modules', payload).then((r) => unwrap(r.data)),
    update: (id, payload) => client.put(`/modules/${id}`, payload).then((r) => unwrap(r.data)),
    remove: (id) => client.delete(`/modules/${id}`).then((r) => r.data),
  },

  // Admissions (secured list, public submit handled elsewhere)
  admissions: {
    list: () => client.get('/admissions').then((r) => unwrap(r.data)),
    get: (id) => client.get(`/admissions/${id}`).then((r) => unwrap(r.data)),
    update: (id, payload) => client.put(`/admissions/${id}`, payload).then((r) => unwrap(r.data)),
    downloadDocument: (id, field) =>
      client.get(`/admissions/${id}/documents/${field}`, { responseType: 'blob' }),
  },

  // Gallery
  gallery: {
    list: () => client.get('/gallery/manage').then((r) => unwrap(r.data)),
    get: (id) => client.get(`/gallery/${id}`).then((r) => unwrap(r.data)),
    create: (formData) =>
      client
        .post('/gallery', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        .then((r) => unwrap(r.data)),
    update: (id, formData) =>
      client
        .post(`/gallery/${id}?_method=PUT`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        .then((r) => unwrap(r.data)),
    remove: (id) => client.delete(`/gallery/${id}`).then((r) => r.data),
    toggleActive: (id) => client.post(`/gallery/${id}/toggle-active`).then((r) => r.data),
  },

  // News
  news: {
    list: () => client.get('/news/manage').then((r) => unwrap(r.data)),
    get: (id) => client.get(`/news/${id}`).then((r) => unwrap(r.data)),
    create: (formData) =>
      client
        .post('/news', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        .then((r) => unwrap(r.data)),
    update: (id, formData) =>
      client
        .post(`/news/${id}?_method=PUT`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        .then((r) => unwrap(r.data)),
    remove: (id) => client.delete(`/news/${id}`).then((r) => r.data),
    toggleActive: (id) => client.post(`/news/${id}/toggle-active`).then((r) => r.data),
  },

  // Slides
  slides: {
    list: () => client.get('/slides/manage').then((r) => unwrap(r.data)),
    get: (id) => client.get(`/slides/manage/${id}`).then((r) => unwrap(r.data)),
    create: (formData) =>
      client
        .post('/slides', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        .then((r) => unwrap(r.data)),
    update: (id, formData) =>
      client
        .post(`/slides/${id}?_method=PUT`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        .then((r) => unwrap(r.data)),
    remove: (id) => client.delete(`/slides/${id}`).then((r) => r.data),
    toggleActive: (id) => client.post(`/slides/${id}/toggle-active`).then((r) => r.data),
    updateOrder: (payload) => client.post('/slides/update-order', payload).then((r) => r.data),
  },

  // Curriculums
  curriculums: {
    list: () => client.get('/curriculums').then((r) => unwrap(r.data)),
    get: (id) => client.get(`/curriculums/${id}`).then((r) => unwrap(r.data)),
    create: (payload) => client.post('/curriculums', payload).then((r) => unwrap(r.data)),
    update: (id, payload) => client.put(`/curriculums/${id}`, payload).then((r) => unwrap(r.data)),
    remove: (id) => client.delete(`/curriculums/${id}`).then((r) => r.data),
  },

  // Teams
  teams: {
    list: () => client.get('/teams').then((r) => unwrap(r.data)),
    get: (id) => client.get(`/teams/${id}`).then((r) => unwrap(r.data)),
    create: (formData) =>
      client
        .post('/teams', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        .then((r) => unwrap(r.data)),
    update: (id, formData) =>
      client
        .post(`/teams/${id}?_method=PUT`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        .then((r) => unwrap(r.data)),
    remove: (id) => client.delete(`/teams/${id}`).then((r) => r.data),
    toggleActive: (id) => client.post(`/teams/${id}/toggle-active`).then((r) => r.data),
  },

  // Students
  students: {
    list: () => client.get('/students').then((r) => unwrap(r.data)),
    get: (id) => client.get(`/students/${id}`).then((r) => unwrap(r.data)),
    create: (formData) =>
      client
        .post('/students', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        .then((r) => unwrap(r.data)),
    update: (id, formData) =>
      client
        .post(`/students/${id}?_method=PUT`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        .then((r) => unwrap(r.data)),
    remove: (id) => client.delete(`/students/${id}`).then((r) => r.data),
    toggleActive: (id) => client.post(`/students/${id}/toggle-active`).then((r) => r.data),
  },

  meta: {
    years: () => client.get('/years').then((r) => unwrap(r.data)),
    semesters: () => client.get('/semesters').then((r) => unwrap(r.data)),
    departments: () => client.get('/departments').then((r) => unwrap(r.data)),
    positions: () => client.get('/positions').then((r) => unwrap(r.data)),
  },

  grades: {
    list: (params) => client.get('/grades', { params }).then((r) => unwrap(r.data)),
    forStudent: (studentId) => client.get(`/students/${studentId}/grades`).then((r) => r.data),
    save: (payload) => client.post('/grades', payload).then((r) => r.data),
    update: (id, payload) => client.put(`/grades/${id}`, payload).then((r) => r.data),
    remove: (id) => client.delete(`/grades/${id}`).then((r) => r.data),
  },

  departments: {
    list: () => client.get('/departments').then((r) => unwrap(r.data)),
    get: (id) => client.get(`/departments/${id}`).then((r) => unwrap(r.data)),
    create: (payload) => client.post('/departments', payload).then((r) => unwrap(r.data)),
    update: (id, payload) => client.put(`/departments/${id}`, payload).then((r) => unwrap(r.data)),
    remove: (id) => client.delete(`/departments/${id}`).then((r) => r.data),
  },

  partners: {
    list: () => client.get('/partners').then((r) => unwrap(r.data)),
    get: (id) => client.get(`/partners/${id}`).then((r) => unwrap(r.data)),
    create: (formData) =>
      client
        .post('/partners', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        .then((r) => unwrap(r.data)),
    update: (id, formData) =>
      client
        .post(`/partners/${id}?_method=PUT`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        .then((r) => unwrap(r.data)),
    remove: (id) => client.delete(`/partners/${id}`).then((r) => r.data),
  },
};

export default adminApi;

