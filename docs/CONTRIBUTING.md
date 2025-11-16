# Contributing to E-Commerce Fashion Store

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to the project.

## 🎯 Ways to Contribute

- 🐛 **Report bugs** - Found an issue? Let us know!
- 💡 **Suggest features** - Have an idea? We'd love to hear it!
- 📝 **Improve documentation** - Help make our docs better
- 💻 **Submit code** - Fix bugs or add features
- 🧪 **Write tests** - Improve test coverage
- 🎨 **Design improvements** - UI/UX enhancements

## 🚀 Getting Started

1. **Fork the repository**
   ```bash
   # Click "Fork" on GitHub
   git clone https://github.com/YOUR_USERNAME/store.git
   cd store
   ```

2. **Install dependencies**
   ```bash
   npm install
   docker-compose up -d
   npx prisma db push
   ```

3. **Create a branch**
   ```bash
   git checkout -b feature/your-feature-name
   # or
   git checkout -b fix/bug-description
   ```

4. **Make your changes**
   - Write clean, readable code
   - Follow the existing code style
   - Add tests if applicable
   - Update documentation

5. **Test your changes**
   ```bash
   npm run lint
   npm run test
   ./test-features.sh
   ```

6. **Commit your changes**
   ```bash
   git add .
   git commit -m "feat: add new feature"
   # or
   git commit -m "fix: resolve bug in payment flow"
   ```

7. **Push and create PR**
   ```bash
   git push origin feature/your-feature-name
   # Then create a Pull Request on GitHub
   ```

## 📝 Commit Message Guidelines

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>: <description>

[optional body]
[optional footer]
```

### Types
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks
- `perf`: Performance improvements

### Examples
```bash
feat: add Spanish language support
fix: resolve Stripe webhook timeout issue
docs: update deployment guide with AWS instructions
refactor: optimize product query performance
test: add unit tests for cart functionality
```

## 🏗️ Project Structure

```
store/
├── app/              # Next.js pages and API routes
├── components/       # React components
├── lib/             # Utility functions
├── prisma/          # Database schema
├── k8s/             # Kubernetes manifests
├── docs/            # Documentation
└── tests/           # Test files
```

## 💻 Code Style

### TypeScript/JavaScript
- Use TypeScript for all new code
- Follow ESLint rules (run `npm run lint`)
- Use functional components with hooks
- Prefer named exports

### CSS
- Use Tailwind CSS utility classes
- Avoid custom CSS unless necessary
- Follow mobile-first approach

### API Routes
- Use proper HTTP status codes
- Add error handling
- Validate input data
- Add JSDoc comments

### Example
```typescript
/**
 * Create a new product
 * @param req - Request with product data
 * @param res - Response object
 */
export async function POST(req: Request) {
  try {
    const data = await req.json()
    
    // Validate input
    if (!data.name || !data.price) {
      return NextResponse.json(
        { error: 'Name and price are required' },
        { status: 400 }
      )
    }
    
    // Create product
    const product = await prisma.product.create({
      data: {
        name: data.name,
        price: data.price,
        // ...
      }
    })
    
    return NextResponse.json(product, { status: 201 })
  } catch (error) {
    console.error('Error creating product:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
```

## 🧪 Testing

### Run Tests
```bash
# Lint
npm run lint

# Type check
npm run type-check

# Feature tests
./test-features.sh

# Manual testing
npm run dev
```

### Writing Tests
- Add tests for new features
- Ensure tests pass before submitting PR
- Test edge cases and error scenarios

## 📚 Documentation

### Update Documentation
- Update relevant docs in `/docs` folder
- Keep README.md up to date
- Add inline code comments
- Update API documentation

### Documentation Style
- Use clear, concise language
- Include code examples
- Add screenshots for UI changes
- Keep formatting consistent

## 🔍 Pull Request Process

1. **Before submitting**
   - ✅ Code follows style guidelines
   - ✅ Tests pass
   - ✅ Documentation updated
   - ✅ No merge conflicts

2. **PR Description**
   - Describe what changed and why
   - Link related issues
   - Add screenshots for UI changes
   - List breaking changes (if any)

3. **Review Process**
   - Maintainers will review your PR
   - Address feedback and make changes
   - Keep PR scope focused
   - Be responsive to comments

4. **After Merge**
   - Your changes will be in the next release
   - Delete your feature branch
   - Update your fork

## 🐛 Reporting Bugs

### Before Reporting
- Check existing issues
- Try latest version
- Test in clean environment

### Bug Report Template
```markdown
**Description**
Clear description of the bug

**Steps to Reproduce**
1. Go to '...'
2. Click on '...'
3. See error

**Expected Behavior**
What should happen

**Actual Behavior**
What actually happens

**Environment**
- OS: [e.g., macOS 13.0]
- Node: [e.g., 20.0.0]
- Browser: [e.g., Chrome 120]

**Screenshots**
If applicable

**Additional Context**
Any other relevant information
```

## 💡 Feature Requests

### Feature Request Template
```markdown
**Problem Statement**
What problem does this solve?

**Proposed Solution**
How should it work?

**Alternatives Considered**
Other solutions you've thought about

**Additional Context**
Screenshots, mockups, etc.
```

## 📜 Code of Conduct

### Our Standards
- Be respectful and inclusive
- Welcome newcomers
- Accept constructive criticism
- Focus on what's best for the community
- Show empathy

### Unacceptable Behavior
- Harassment or discrimination
- Trolling or insulting comments
- Personal attacks
- Publishing private information
- Other unprofessional conduct

## 📞 Questions?

- 💬 [GitHub Discussions](https://github.com/Jaicodesn/store/discussions)
- 🐛 [GitHub Issues](https://github.com/Jaicodesn/store/issues)
- 📧 Email: support@example.com

## 🙏 Recognition

Contributors will be:
- Listed in our Contributors section
- Mentioned in release notes
- Thanked in our documentation

Thank you for contributing! 🎉
